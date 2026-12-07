import { useEffect, useRef, useState } from 'react';
import { ImagePlus, ScanText, Sparkles, Upload } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { ExtractionMode } from '../types';

interface ImageDropzoneProps {
  onFilesAdded: (files: File[]) => void;
  extractionMode: ExtractionMode;
  onExtractionModeChange: (mode: ExtractionMode) => void;
  t: TranslationDictionary;
}

export function ImageDropzone({
  onFilesAdded,
  extractionMode,
  onExtractionModeChange,
  t,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const items = event.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            imageFiles.push(file);
          }
        }
      }
      if (imageFiles.length > 0) {
        event.preventDefault();
        onFilesAdded(imageFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onFilesAdded]);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const valid = Array.from(fileList).filter(
      (file) =>
        file.type.startsWith('image/') ||
        /\.(jpe?g|png|webp|heic|heif|tiff?|bmp|gif)$/i.test(file.name)
    );
    if (valid.length > 0) {
      onFilesAdded(valid);
    }
  };

  const modes: {
    value: ExtractionMode;
    label: string;
    desc: string;
    Icon: typeof Sparkles;
  }[] = [
    { value: 'auto', label: t.modeAuto, desc: t.modeAutoDesc, Icon: Sparkles },
    { value: 'exif', label: t.modeExif, desc: t.modeExifDesc, Icon: ImagePlus },
    { value: 'ocr', label: t.modeOcr, desc: t.modeOcrDesc, Icon: ScanText },
  ];

  const activeMode = modes.find((m) => m.value === extractionMode) ?? modes[0];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50/70 dark:border-emerald-400 dark:bg-emerald-950/30'
            : 'border-slate-300 bg-slate-50/70 hover:border-emerald-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-emerald-500/70 dark:hover:bg-slate-950/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          <Upload className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {t.dropzoneTitle}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t.dropzoneSubtitle}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-emerald-700">
            {t.browseFiles}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {t.dropzoneFormats}
          </span>
        </div>
        <p className="mt-2.5 text-[11px] text-slate-400 dark:text-slate-500">
          {t.pasteShortcutHint}
        </p>
      </div>

      {/* Extraction Mode Selector */}
      <div className="mt-3.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {t.extractionModeLabel}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {activeMode.desc}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-950">
          {modes.map(({ value, label, Icon }) => {
            const active = extractionMode === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onExtractionModeChange(value)}
                aria-pressed={active}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
