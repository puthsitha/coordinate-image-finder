import { useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RotateCw,
  ScanText,
  Trash2,
  X,
} from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { CoordinatePoint, ImageRecord } from '../types';

interface ImageDetailsPanelProps {
  images: ImageRecord[];
  selectedImage: ImageRecord | null;
  onSelectImage: (id: string) => void;
  onRemoveImage: (id: string) => void;
  onClearAll: () => void;
  onRescanExifAndAuto: (id: string) => void;
  onRunOcr: (id: string) => void;
  onSelectCandidate: (id: string, point: CoordinatePoint) => void;
  t: TranslationDictionary;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageDetailsPanel({
  images,
  selectedImage,
  onSelectImage,
  onRemoveImage,
  onClearAll,
  onRescanExifAndAuto,
  onRunOcr,
  onSelectCandidate,
  t,
}: ImageDetailsPanelProps) {
  const [showExif, setShowExif] = useState(false);
  const [showOcrText, setShowOcrText] = useState(false);

  if (images.length === 0 || !selectedImage) {
    return null;
  }

  const getStatusDisplay = (record: ImageRecord) => {
    switch (record.status) {
      case 'pending':
        return {
          text: t.statusPending,
          classes:
            'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
          spinning: false,
        };
      case 'scanning-exif':
        return {
          text: t.statusScanningExif,
          classes:
            'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
          spinning: true,
        };
      case 'scanning-ocr':
        return {
          text: `${t.statusScanningOcr} (${record.ocrProgress}%)`,
          classes:
            'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
          spinning: true,
        };
      case 'found':
        return {
          text: t.statusFound,
          classes:
            'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
          spinning: false,
        };
      case 'not-found':
        return {
          text: t.statusNotFound,
          classes:
            'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
          spinning: false,
        };
      case 'error':
        return {
          text: t.statusError,
          classes:
            'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
          spinning: false,
        };
    }
  };

  const statusInfo = getStatusDisplay(selectedImage);
  const isScanning =
    selectedImage.status === 'scanning-exif' ||
    selectedImage.status === 'scanning-ocr';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Queue strip */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t.queueTitle} ({images.length})
        </span>
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t.clearAll}
        </button>
      </div>

      {images.length > 1 && (
        <div className="mb-3.5 flex gap-2 overflow-x-auto pb-1">
          {images.map((item) => {
            const active = item.id === selectedImage.id;
            return (
              <div
                key={item.id}
                className={`group relative shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  active
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectImage(item.id)}
                  className="block h-14 w-14 focus:outline-none"
                >
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </button>
                <span
                  className={`pointer-events-none absolute bottom-1 left-1 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                    item.status === 'found'
                      ? 'bg-emerald-500'
                      : item.status === 'scanning-exif' ||
                        item.status === 'scanning-ocr'
                      ? 'bg-amber-500'
                      : item.status === 'error'
                      ? 'bg-rose-500'
                      : 'bg-slate-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => onRemoveImage(item.id)}
                  title={t.removeImage}
                  aria-label={t.removeImage}
                  className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/70 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Image Card */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-32 sm:w-36 dark:border-slate-800 dark:bg-slate-950">
          <img
            src={selectedImage.previewUrl}
            alt={selectedImage.name}
            className="h-full w-full object-contain"
          />
          {images.length === 1 && (
            <button
              type="button"
              onClick={() => onRemoveImage(selectedImage.id)}
              title={t.removeImage}
              aria-label={t.removeImage}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white transition-colors hover:bg-rose-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p
                className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100"
                title={selectedImage.name}
              >
                {selectedImage.name}
              </p>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusInfo.classes}`}
              >
                {statusInfo.spinning ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : selectedImage.status === 'found' ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : selectedImage.status === 'error' ? (
                  <AlertCircle className="h-3 w-3" />
                ) : null}
                {statusInfo.text}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {t.fileSizeLabel}: {formatFileSize(selectedImage.size)}
              </span>
              {selectedImage.width && selectedImage.height ? (
                <span>
                  {t.dimensionsLabel}: {selectedImage.width} × {selectedImage.height}
                </span>
              ) : null}
            </div>

            {selectedImage.status === 'scanning-ocr' && (
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-200"
                  style={{ width: `${Math.max(5, selectedImage.ocrProgress)}%` }}
                />
              </div>
            )}

            {selectedImage.errorMessage && (
              <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                {selectedImage.errorMessage}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isScanning}
              onClick={() => onRunOcr(selectedImage.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ScanText className="h-3.5 w-3.5" />
              {t.scanWithOcr}
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => onRescanExifAndAuto(selectedImage.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCw className="h-3.5 w-3.5" />
              {t.rescanImage}
            </button>
          </div>
        </div>
      </div>

      {/* Multiple OCR Candidates */}
      {selectedImage.candidates.length > 1 && (
        <div className="mt-3.5 border-t border-slate-100 pt-3 dark:border-slate-800">
          <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            {t.candidatesTitle} ({selectedImage.candidates.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {selectedImage.candidates.map((cand, idx) => {
              const isSelected =
                selectedImage.coordinate &&
                Math.abs(selectedImage.coordinate.lat - cand.lat) < 1e-5 &&
                Math.abs(selectedImage.coordinate.lng - cand.lng) < 1e-5;
              return (
                <button
                  key={`${cand.format}-${idx}`}
                  type="button"
                  onClick={() =>
                    onSelectCandidate(selectedImage.id, {
                      lat: cand.lat,
                      lng: cand.lng,
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <span className="mr-1.5 font-sans text-[10px] font-semibold uppercase opacity-70">
                    {cand.format}
                  </span>
                  {cand.lat.toFixed(5)}, {cand.lng.toFixed(5)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Collapsible EXIF & Raw OCR Details */}
      <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setShowExif((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
        >
          <span className="inline-flex items-center gap-1.5">
            <Camera className="h-3.5 w-3.5" />
            {t.exifMetadataTitle}
          </span>
          {showExif ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {showExif && (
          <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950">
            {selectedImage.exifDetails ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                {(selectedImage.exifDetails.make ||
                  selectedImage.exifDetails.model) && (
                  <div>
                    <dt className="text-[11px] text-slate-400">{t.cameraLabel}</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-200">
                      {[
                        selectedImage.exifDetails.make,
                        selectedImage.exifDetails.model,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    </dd>
                  </div>
                )}
                {selectedImage.exifDetails.capturedAt && (
                  <div>
                    <dt className="text-[11px] text-slate-400">
                      {t.capturedAtLabel}
                    </dt>
                    <dd className="font-mono text-[11px] font-medium text-slate-800 dark:text-slate-200">
                      {selectedImage.exifDetails.capturedAt}
                    </dd>
                  </div>
                )}
                {selectedImage.exifDetails.altitude !== undefined && (
                  <div>
                    <dt className="text-[11px] text-slate-400">{t.altitudeLabel}</dt>
                    <dd className="font-mono font-medium text-slate-800 dark:text-slate-200">
                      {selectedImage.exifDetails.altitude.toFixed(1)} m
                    </dd>
                  </div>
                )}
                {selectedImage.exifDetails.direction !== undefined && (
                  <div>
                    <dt className="text-[11px] text-slate-400">
                      {t.directionLabel}
                    </dt>
                    <dd className="font-mono font-medium text-slate-800 dark:text-slate-200">
                      {selectedImage.exifDetails.direction.toFixed(1)}°
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-slate-500 dark:text-slate-400">
                {t.noExifMetadata}
              </p>
            )}
          </div>
        )}

        {selectedImage.ocrText !== undefined && (
          <>
            <button
              type="button"
              onClick={() => setShowOcrText((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
            >
              <span className="inline-flex items-center gap-1.5">
                <ScanText className="h-3.5 w-3.5" />
                {t.ocrRawTextTitle}
              </span>
              {showOcrText ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            {showOcrText && (
              <pre className="max-h-36 overflow-auto rounded-xl bg-slate-50 p-3 font-mono text-[11px] whitespace-pre-wrap text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                {selectedImage.ocrText || t.noOcrText}
              </pre>
            )}
          </>
        )}
      </div>
    </section>
  );
}
