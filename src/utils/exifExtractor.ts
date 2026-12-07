import exifr from 'exifr';
import type { CoordinatePoint, ExifDetails } from '../types';
import { isValidCoordinate } from './coordinateParser';

export interface ExifExtractionResult {
  coordinate: CoordinatePoint | null;
  details?: ExifDetails;
}

function formatCapturedAt(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().replace('T', ' ').slice(0, 19);
  }
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return undefined;
}

export async function extractExifCoordinates(
  file: File
): Promise<ExifExtractionResult> {
  try {
    const parsed = await exifr.parse(file, {
      gps: true,
      tiff: true,
      exif: true,
      xmp: true,
    });

    let lat = typeof parsed?.latitude === 'number' ? parsed.latitude : Number.NaN;
    let lng = typeof parsed?.longitude === 'number' ? parsed.longitude : Number.NaN;

    if (!isValidCoordinate(lat, lng)) {
      const gpsFallback = await exifr.gps(file).catch(() => undefined);
      if (
        gpsFallback &&
        typeof gpsFallback.latitude === 'number' &&
        typeof gpsFallback.longitude === 'number'
      ) {
        lat = gpsFallback.latitude;
        lng = gpsFallback.longitude;
      }
    }

    const details: ExifDetails = {};
    if (typeof parsed?.GPSAltitude === 'number' && Number.isFinite(parsed.GPSAltitude)) {
      details.altitude = parsed.GPSAltitude;
    }
    if (
      typeof parsed?.GPSImgDirection === 'number' &&
      Number.isFinite(parsed.GPSImgDirection)
    ) {
      details.direction = parsed.GPSImgDirection;
    }
    if (typeof parsed?.Make === 'string' && parsed.Make.trim()) {
      details.make = parsed.Make.trim();
    }
    if (typeof parsed?.Model === 'string' && parsed.Model.trim()) {
      details.model = parsed.Model.trim();
    }
    const capturedAt = formatCapturedAt(
      parsed?.DateTimeOriginal ?? parsed?.CreateDate ?? parsed?.ModifyDate
    );
    if (capturedAt) {
      details.capturedAt = capturedAt;
    }

    const hasDetails = Object.keys(details).length > 0;
    const coordinate = isValidCoordinate(lat, lng) ? { lat, lng } : null;

    return {
      coordinate,
      details: hasDetails ? details : undefined,
    };
  } catch {
    return { coordinate: null };
  }
}
