import { useEffect, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Edit3,
  ExternalLink,
  Globe2,
  Link2,
  ScanText,
} from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { CoordinatePoint, CoordinateSource, ImageRecord } from '../types';
import {
  buildGoogleEarth3DUrl,
  buildGoogleEarthSearchUrl,
  formatDMS,
  formatDecimal,
  parseManualInput,
} from '../utils/coordinateParser';

interface CoordinatePanelProps {
  coordinate: CoordinatePoint | null;
  source?: CoordinateSource;
  altitude?: number;
  selectedImage: ImageRecord | null;
  onUpdateCoordinate: (point: CoordinatePoint) => void;
  onRunOcr?: () => void;
  t: TranslationDictionary;
}

export function CoordinatePanel({
  coordinate,
  source,
  altitude,
  selectedImage,
  onUpdateCoordinate,
  onRunOcr,
  t,
}: CoordinatePanelProps) {
  const [copiedKey, setCopiedKey] = useState<'dd' | 'dms' | 'link' | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    setIsEditing(false);
    setInputError(null);
    if (coordinate) {
      setManualInput(formatDecimal(coordinate.lat, coordinate.lng));
    } else {
      setManualInput('');
    }
  }, [coordinate, selectedImage?.id]);

  const handleCopy = async (text: string, key: 'dd' | 'dms' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be blocked in non-HTTPS contexts; ignore silently
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseManualInput(manualInput);
    if (!parsed) {
      setInputError(t.invalidCoordinateError);
      return;
    }
    setInputError(null);
    setIsEditing(false);
    onUpdateCoordinate(parsed);
  };

  const getSourceBadge = () => {
    if (!source) return null;
    const label =
      source === 'exif'
        ? t.sourceExif
        : source === 'ocr'
        ? t.sourceOcr
        : t.sourceManual;
    const badgeColor =
      source === 'exif'
        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
        : source === 'ocr'
        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300'
        : 'bg-violet-100 text-violet-800 dark:bg-violet-950/80 dark:text-violet-300';
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badgeColor}`}
      >
        {label}
      </span>
    );
  };

  const ddText = coordinate ? formatDecimal(coordinate.lat, coordinate.lng) : '';
  const dmsText = coordinate ? formatDMS(coordinate.lat, coordinate.lng) : '';
  const earthSearchUrl = coordinate
    ? buildGoogleEarthSearchUrl(coordinate.lat, coordinate.lng)
    : '#';
  const earth3DUrl = coordinate
    ? buildGoogleEarth3DUrl(coordinate.lat, coordinate.lng, altitude ?? 0)
    : '#';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.coordinatesTitle}
          </h2>
          {coordinate && getSourceBadge()}
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              setManualInput(
                coordinate ? formatDecimal(coordinate.lat, coordinate.lng) : ''
              );
              setInputError(null);
              setIsEditing(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Edit3 className="h-3.5 w-3.5" />
            {t.editManually}
          </button>
        )}
      </div>

      {isEditing && (
        <form onSubmit={handleManualSubmit} className="mb-4 space-y-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => {
              setManualInput(e.target.value);
              if (inputError) setInputError(null);
            }}
            placeholder={t.manualInputPlaceholder}
            autoFocus
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {inputError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {inputError}
            </p>
          )}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
            >
              {t.applyCoordinates}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setInputError(null);
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {coordinate ? (
        <div className="space-y-3">
          {/* Decimal Degrees Card */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/70">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {t.decimalDegrees}
              </p>
              <p className="mt-0.5 truncate font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {ddText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(ddText, 'dd')}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copiedKey === 'dd' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>
          </div>

          {/* DMS Card */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/70">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {t.dmsLabel}
              </p>
              <p className="mt-0.5 truncate font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                {dmsText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(dmsText, 'dms')}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copiedKey === 'dms' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>
          </div>

          {/* Lat / Lng Quick Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {t.latitude}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                {coordinate.lat.toFixed(6)}°
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {t.longitude}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                {coordinate.lng.toFixed(6)}°
              </span>
            </div>
          </div>

          {/* Google Earth Action Buttons */}
          <div className="space-y-2 pt-1">
            <a
              href={earthSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all hover:from-emerald-500 hover:to-teal-500 active:scale-[0.99]"
            >
              <Globe2 className="h-4.5 w-4.5" />
              <span>{t.openInGoogleEarth}</span>
              <ExternalLink className="h-4 w-4 opacity-85" />
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={earth3DUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Compass className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate">{t.openInGoogleEarth3D}</span>
              </a>

              <button
                type="button"
                onClick={() => handleCopy(earthSearchUrl, 'link')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {copiedKey === 'link' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                    <span className="truncate">{t.copyGoogleEarthLink}</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
              {t.googleEarthHint}
            </p>
          </div>
        </div>
      ) : (
        !isEditing && (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t.noCoordinatesTitle}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              {t.noCoordinatesDesc}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {selectedImage && onRunOcr && (
                <button
                  type="button"
                  onClick={onRunOcr}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
                >
                  <ScanText className="h-3.5 w-3.5" />
                  {t.tryOcrHint}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setInputError(null);
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {t.manualEntryBtn}
              </button>
            </div>
          </div>
        )
      )}
    </section>
  );
}
