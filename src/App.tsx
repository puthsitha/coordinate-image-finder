import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CoordinatePanel } from './components/CoordinatePanel';
import { Header } from './components/Header';
import { ImageDetailsPanel } from './components/ImageDetailsPanel';
import { ImageDropzone } from './components/ImageDropzone';
import { MapPreview } from './components/MapPreview';
import { useLanguage } from './hooks/useLanguage';
import { useTheme } from './hooks/useTheme';
import type { CoordinatePoint, ExtractionMode, ImageRecord } from './types';
import { extractExifCoordinates } from './utils/exifExtractor';
import { extractOcrCoordinates } from './utils/ocrExtractor';

function getImageDimensions(
  url: string
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function App() {
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [images, setImages] = useState<ImageRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [extractionMode, setExtractionMode] = useState<ExtractionMode>('auto');
  const [standaloneCoord, setStandaloneCoord] = useState<CoordinatePoint | null>(
    null
  );

  const previewUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const updateRecord = useCallback(
    (id: string, updater: (prev: ImageRecord) => ImageRecord) => {
      setImages((prevList) =>
        prevList.map((item) => (item.id === id ? updater(item) : item))
      );
    },
    []
  );

  const runExtraction = useCallback(
    async (id: string, file: File, mode: ExtractionMode) => {
      try {
        if (mode === 'auto' || mode === 'exif') {
          updateRecord(id, (prev) => ({
            ...prev,
            status: 'scanning-exif',
            ocrProgress: 0,
            errorMessage: undefined,
          }));

          const exifResult = await extractExifCoordinates(file);

          if (exifResult.coordinate) {
            updateRecord(id, (prev) => ({
              ...prev,
              status: 'found',
              coordinate: exifResult.coordinate ?? undefined,
              source: 'exif',
              exifDetails: exifResult.details,
            }));
            return;
          }

          updateRecord(id, (prev) => ({
            ...prev,
            exifDetails: exifResult.details ?? prev.exifDetails,
          }));

          if (mode === 'exif') {
            updateRecord(id, (prev) => ({
              ...prev,
              status: 'not-found',
              coordinate: undefined,
              source: undefined,
            }));
            return;
          }
        }

        // OCR pass (either mode === 'ocr' or auto fallback)
        updateRecord(id, (prev) => ({
          ...prev,
          status: 'scanning-ocr',
          ocrProgress: 0,
          errorMessage: undefined,
        }));

        const ocrResult = await extractOcrCoordinates(file, (progress) => {
          updateRecord(id, (prev) => ({
            ...prev,
            ocrProgress: progress,
          }));
        });

        const first = ocrResult.candidates[0];
        updateRecord(id, (prev) => ({
          ...prev,
          status: first ? 'found' : 'not-found',
          ocrProgress: 100,
          ocrText: ocrResult.text,
          candidates: ocrResult.candidates,
          coordinate: first ? { lat: first.lat, lng: first.lng } : undefined,
          source: first ? 'ocr' : undefined,
        }));
      } catch (err) {
        updateRecord(id, (prev) => ({
          ...prev,
          status: 'error',
          errorMessage: err instanceof Error ? err.message : 'Extraction failed',
        }));
      }
    },
    [updateRecord]
  );

  const handleFilesAdded = useCallback(
    (files: File[]) => {
      const newRecords: ImageRecord[] = files.map((file) => {
        const previewUrl = URL.createObjectURL(file);
        previewUrlsRef.current.add(previewUrl);
        return {
          id: crypto.randomUUID(),
          file,
          previewUrl,
          name: file.name || 'pasted-image.png',
          size: file.size,
          status: 'pending',
          ocrProgress: 0,
          candidates: [],
        };
      });

      setImages((prev) => [...newRecords, ...prev]);
      if (newRecords[0]) {
        setSelectedId(newRecords[0].id);
        setStandaloneCoord(null);
      }

      for (const record of newRecords) {
        void getImageDimensions(record.previewUrl).then((dims) => {
          if (dims) {
            updateRecord(record.id, (prev) => ({
              ...prev,
              width: dims.width,
              height: dims.height,
            }));
          }
        });
        void runExtraction(record.id, record.file, extractionMode);
      }
    },
    [extractionMode, runExtraction, updateRecord]
  );

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current.delete(target.previewUrl);
      }
      const next = prev.filter((item) => item.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setImages((prev) => {
      prev.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
        previewUrlsRef.current.delete(item.previewUrl);
      });
      return [];
    });
    setSelectedId(null);
  };

  const selectedImage =
    images.find((item) => item.id === selectedId) ?? images[0] ?? null;

  const activeCoordinate: CoordinatePoint | null = selectedImage
    ? selectedImage.coordinate ?? null
    : standaloneCoord;

  const activeSource = selectedImage
    ? selectedImage.source
    : standaloneCoord
    ? 'manual'
    : undefined;

  const handleCoordinateUpdate = useCallback(
    (point: CoordinatePoint) => {
      if (selectedImage) {
        updateRecord(selectedImage.id, (prev) => ({
          ...prev,
          status: 'found',
          coordinate: point,
          source: 'manual',
          errorMessage: undefined,
        }));
      } else {
        setStandaloneCoord(point);
      }
    },
    [selectedImage, updateRecord]
  );

  const handleSelectCandidate = (id: string, point: CoordinatePoint) => {
    updateRecord(id, (prev) => ({
      ...prev,
      status: 'found',
      coordinate: point,
      source: 'ocr',
    }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onThemeChange={setTheme}
        t={t}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Upload, Image Details & Coordinates */}
          <div className="space-y-5 lg:col-span-5">
            <ImageDropzone
              onFilesAdded={handleFilesAdded}
              extractionMode={extractionMode}
              onExtractionModeChange={setExtractionMode}
              t={t}
            />

            <ImageDetailsPanel
              images={images}
              selectedImage={selectedImage}
              onSelectImage={(id) => setSelectedId(id)}
              onRemoveImage={handleRemoveImage}
              onClearAll={handleClearAll}
              onRescanExifAndAuto={(id) => {
                const target = images.find((img) => img.id === id);
                if (target) {
                  void runExtraction(target.id, target.file, extractionMode);
                }
              }}
              onRunOcr={(id) => {
                const target = images.find((img) => img.id === id);
                if (target) {
                  void runExtraction(target.id, target.file, 'ocr');
                }
              }}
              onSelectCandidate={handleSelectCandidate}
              t={t}
            />

            <CoordinatePanel
              coordinate={activeCoordinate}
              source={activeSource}
              altitude={selectedImage?.exifDetails?.altitude}
              selectedImage={selectedImage}
              onUpdateCoordinate={handleCoordinateUpdate}
              onRunOcr={
                selectedImage
                  ? () =>
                      void runExtraction(
                        selectedImage.id,
                        selectedImage.file,
                        'ocr'
                      )
                  : undefined
              }
              t={t}
            />
          </div>

          {/* Right Column: Interactive Map Preview */}
          <div className="lg:sticky lg:top-20 lg:col-span-7">
            <MapPreview
              coordinate={activeCoordinate}
              onCoordinateChange={handleCoordinateUpdate}
              t={t}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/60 py-3 dark:border-slate-800/80 dark:bg-slate-950/60">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 text-xs text-slate-500 sm:px-6 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>{t.footerPrivacyNote}</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
