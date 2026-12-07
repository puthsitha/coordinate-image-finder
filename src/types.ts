export type Language = 'en' | 'km';

export type ThemeMode = 'system' | 'light' | 'dark';

export type ExtractionMode = 'auto' | 'exif' | 'ocr';

export type CoordinateSource = 'exif' | 'ocr' | 'manual';

export type CoordinateFormat = 'dd' | 'dms' | 'ddm' | 'utm';

export type ExtractionStatus =
  | 'pending'
  | 'scanning-exif'
  | 'scanning-ocr'
  | 'found'
  | 'not-found'
  | 'error';

export interface ParsedCoordinate {
  lat: number;
  lng: number;
  raw: string;
  format: CoordinateFormat;
  confidence: 'high' | 'medium';
}

export interface ExifDetails {
  altitude?: number;
  direction?: number;
  make?: string;
  model?: string;
  capturedAt?: string;
}

export interface CoordinatePoint {
  lat: number;
  lng: number;
}

export interface ImageRecord {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
  width?: number;
  height?: number;
  status: ExtractionStatus;
  ocrProgress: number;
  coordinate?: CoordinatePoint;
  source?: CoordinateSource;
  candidates: ParsedCoordinate[];
  exifDetails?: ExifDetails;
  ocrText?: string;
  errorMessage?: string;
}
