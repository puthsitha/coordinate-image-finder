import type { CoordinatePoint, ParsedCoordinate } from '../types';

/**
 * Normalizes common OCR noise and Unicode typography variants
 * (smart quotes, Unicode minus signs, degree symbols) before regex matching.
 */
export function normalizeCoordinateText(text: string): string {
  return text
    .replace(/[−–—]/g, '-')
    .replace(/[’‘′`]/g, "'")
    .replace(/[”“″]/g, '"')
    .replace(/[º˚]/g, '°')
    .replace(/\u00A0/g, ' ');
}

export function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function toSignedNumber(raw: string, hemi?: string): number {
  const num = Number.parseFloat(raw.replace(',', '.'));
  if (!Number.isFinite(num)) return Number.NaN;
  if (!hemi) return num;
  const upper = hemi.toUpperCase();
  if (upper === 'S' || upper === 'W') {
    return -Math.abs(num);
  }
  return Math.abs(num);
}

function dmsToDecimal(
  degRaw: string,
  minRaw: string,
  secRaw: string,
  hemi: string
): number {
  const deg = Number.parseFloat(degRaw);
  const min = Number.parseFloat(minRaw);
  const sec = Number.parseFloat(secRaw.replace(',', '.'));
  if (!Number.isFinite(deg) || !Number.isFinite(min) || !Number.isFinite(sec)) {
    return Number.NaN;
  }
  if (deg < 0 || min < 0 || min >= 60 || sec < 0 || sec >= 60) {
    return Number.NaN;
  }
  const value = deg + min / 60 + sec / 3600;
  const upper = hemi.toUpperCase();
  return upper === 'S' || upper === 'W' ? -value : value;
}

function ddmToDecimal(degRaw: string, minRaw: string, hemi: string): number {
  const deg = Number.parseFloat(degRaw);
  const min = Number.parseFloat(minRaw.replace(',', '.'));
  if (!Number.isFinite(deg) || !Number.isFinite(min)) {
    return Number.NaN;
  }
  if (deg < 0 || min < 0 || min >= 60) {
    return Number.NaN;
  }
  const value = deg + min / 60;
  const upper = hemi.toUpperCase();
  return upper === 'S' || upper === 'W' ? -value : value;
}

/**
 * Converts WGS84 UTM coordinates to geographic Latitude/Longitude (degrees).
 */
export function utmToLatLng(
  zone: number,
  bandOrHemi: string,
  easting: number,
  northing: number
): CoordinatePoint | null {
  if (!Number.isInteger(zone) || zone < 1 || zone > 60) return null;
  if (!Number.isFinite(easting) || !Number.isFinite(northing)) return null;
  if (easting < 100_000 || easting > 999_999) return null;
  if (northing < 0 || northing > 10_000_000) return null;

  const upper = bandOrHemi.toUpperCase();
  // Standard MGRS/UTM latitude bands: C-M are southern hemisphere, N-X are northern.
  const isNorthern = upper >= 'N';

  const a = 6378137.0;
  const eccSquared = 0.00669438;
  const k0 = 0.9996;
  const eccPrimeSquared = eccSquared / (1 - eccSquared);
  const e1 = (1 - Math.sqrt(1 - eccSquared)) / (1 + Math.sqrt(1 - eccSquared));

  const x = easting - 500000.0;
  const y = isNorthern ? northing : northing - 10000000.0;

  const longOrigin = (zone - 1) * 6 - 180 + 3;

  const m = y / k0;
  const mu =
    m /
    (a *
      (1 -
        eccSquared / 4 -
        (3 * eccSquared * eccSquared) / 64 -
        (5 * eccSquared * eccSquared * eccSquared) / 256));

  const phi1Rad =
    mu +
    ((3 * e1) / 2 - (27 * Math.pow(e1, 3)) / 32) * Math.sin(2 * mu) +
    ((21 * Math.pow(e1, 2)) / 16 - (55 * Math.pow(e1, 4)) / 32) *
      Math.sin(4 * mu) +
    ((151 * Math.pow(e1, 3)) / 96) * Math.sin(6 * mu);

  const sinPhi1 = Math.sin(phi1Rad);
  const cosPhi1 = Math.cos(phi1Rad);
  const tanPhi1 = Math.tan(phi1Rad);

  const n1 = a / Math.sqrt(1 - eccSquared * sinPhi1 * sinPhi1);
  const t1 = tanPhi1 * tanPhi1;
  const c1 = eccPrimeSquared * cosPhi1 * cosPhi1;
  const r1 =
    (a * (1 - eccSquared)) /
    Math.pow(1 - eccSquared * sinPhi1 * sinPhi1, 1.5);
  const d = x / (n1 * k0);

  const latRad =
    phi1Rad -
    ((n1 * tanPhi1) / r1) *
      ((d * d) / 2 -
        ((5 + 3 * t1 + 10 * c1 - 4 * c1 * c1 - 9 * eccPrimeSquared) *
          Math.pow(d, 4)) /
          24 +
        ((61 +
          90 * t1 +
          298 * c1 +
          45 * t1 * t1 -
          252 * eccPrimeSquared -
          3 * c1 * c1) *
          Math.pow(d, 6)) /
          720);

  const lngRad =
    (d -
      ((1 + 2 * t1 + c1) * Math.pow(d, 3)) / 6 +
      ((5 -
        2 * c1 +
        28 * t1 -
        3 * c1 * c1 +
        8 * eccPrimeSquared +
        24 * t1 * t1) *
        Math.pow(d, 5)) /
        120) /
    cosPhi1;

  const lat = (latRad * 180) / Math.PI;
  const lng = longOrigin + (lngRad * 180) / Math.PI;

  if (!isValidCoordinate(lat, lng)) return null;
  return { lat, lng };
}

function addCandidate(
  list: ParsedCoordinate[],
  candidate: ParsedCoordinate,
  allowZeroZero: boolean
) {
  if (!isValidCoordinate(candidate.lat, candidate.lng)) return;
  if (!allowZeroZero && Math.abs(candidate.lat) < 1e-6 && Math.abs(candidate.lng) < 1e-6) {
    return;
  }
  const duplicate = list.some(
    (item) =>
      Math.abs(item.lat - candidate.lat) < 5e-5 &&
      Math.abs(item.lng - candidate.lng) < 5e-5
  );
  if (!duplicate) {
    list.push(candidate);
  }
}

interface ParseOptions {
  minDecimalDigitsForPlainDD?: number;
  allowZeroZero?: boolean;
}

export function parseCoordinatesFromText(
  inputText: string,
  options: ParseOptions = {}
): ParsedCoordinate[] {
  const { minDecimalDigitsForPlainDD = 3, allowZeroZero = false } = options;
  const text = normalizeCoordinateText(inputText);
  const results: ParsedCoordinate[] = [];

  // 1. Labeled Decimal Degrees (e.g. "Lat: 11.5564, Lng: 104.9282" or across lines)
  const labeledDdRegex =
    /(?:lat(?:itude)?)\s*[:=]?\s*([+-]?\d{1,2}(?:[.,]\d+)?)\s*°?\s*([NS])?(?=[\s,;|\n/])[\s,;|\n/]+(?:lon(?:g|gitude)?|lng)\s*[:=]?\s*([+-]?\d{1,3}(?:[.,]\d+)?)\s*°?\s*([EW])?/gi;
  for (const match of text.matchAll(labeledDdRegex)) {
    const lat = toSignedNumber(match[1], match[2]);
    const lng = toSignedNumber(match[3], match[4]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].replace(/\s+/g, ' ').trim(),
        format: 'dd',
        confidence: 'high',
      },
      true
    );
  }

  // 2. DMS (hemisphere after): 11°33'23.04"N, 104°55'41.52"E
  const dmsPostfixRegex =
    /(\d{1,3})\s*°\s*(\d{1,2})\s*'\s*(\d{1,2}(?:[.,]\d+)?)\s*"?\s*([NS])[\s,;/|]+(\d{1,3})\s*°\s*(\d{1,2})\s*'\s*(\d{1,2}(?:[.,]\d+)?)\s*"?\s*([EW])/gi;
  for (const match of text.matchAll(dmsPostfixRegex)) {
    const lat = dmsToDecimal(match[1], match[2], match[3], match[4]);
    const lng = dmsToDecimal(match[5], match[6], match[7], match[8]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].trim(),
        format: 'dms',
        confidence: 'high',
      },
      allowZeroZero
    );
  }

  // 3. DMS (hemisphere before): N 11°33'23.04" E 104°55'41.52"
  const dmsPrefixRegex =
    /\b([NS])\s*(\d{1,3})\s*°\s*(\d{1,2})\s*'\s*(\d{1,2}(?:[.,]\d+)?)\s*"?[\s,;/|]+([EW])\s*(\d{1,3})\s*°\s*(\d{1,2})\s*'\s*(\d{1,2}(?:[.,]\d+)?)\s*"?/gi;
  for (const match of text.matchAll(dmsPrefixRegex)) {
    const lat = dmsToDecimal(match[2], match[3], match[4], match[1]);
    const lng = dmsToDecimal(match[6], match[7], match[8], match[5]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].trim(),
        format: 'dms',
        confidence: 'high',
      },
      allowZeroZero
    );
  }

  // 4. DDM (hemisphere after): 11° 33.384' N, 104° 55.692' E
  const ddmPostfixRegex =
    /(\d{1,3})\s*°\s*(\d{1,2}(?:[.,]\d+)?)\s*'\s*([NS])[\s,;/|]+(\d{1,3})\s*°\s*(\d{1,2}(?:[.,]\d+)?)\s*'\s*([EW])/gi;
  for (const match of text.matchAll(ddmPostfixRegex)) {
    const lat = ddmToDecimal(match[1], match[2], match[3]);
    const lng = ddmToDecimal(match[4], match[5], match[6]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].trim(),
        format: 'ddm',
        confidence: 'high',
      },
      allowZeroZero
    );
  }

  // 5. DDM (hemisphere before): N 11° 33.384', E 104° 55.692'
  const ddmPrefixRegex =
    /\b([NS])\s*(\d{1,3})\s*°\s*(\d{1,2}(?:[.,]\d+)?)\s*'[\s,;/|]+([EW])\s*(\d{1,3})\s*°\s*(\d{1,2}(?:[.,]\d+)?)\s*'/gi;
  for (const match of text.matchAll(ddmPrefixRegex)) {
    const lat = ddmToDecimal(match[2], match[3], match[1]);
    const lng = ddmToDecimal(match[5], match[6], match[4]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].trim(),
        format: 'ddm',
        confidence: 'high',
      },
      allowZeroZero
    );
  }

  // 6. Hemisphere-tagged Decimal Degrees: 11.5564° N, 104.9282° E
  const ddPostfixRegex =
    /(\d{1,2}(?:\.\d+)?)\s*°?\s*([NS])\b[\s,;/|]+(\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])\b/gi;
  for (const match of text.matchAll(ddPostfixRegex)) {
    const lat = toSignedNumber(match[1], match[2]);
    const lng = toSignedNumber(match[3], match[4]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].trim(),
        format: 'dd',
        confidence: 'high',
      },
      allowZeroZero
    );
  }

  // 7. Hemisphere-prefixed Decimal Degrees: N 11.5564°, E 104.9282°
  const ddPrefixRegex =
    /\b([NS])\s*(\d{1,2}(?:\.\d+)?)\s*°?[\s,;/|]+([EW])\s*(\d{1,3}(?:\.\d+)?)\s*°?/gi;
  for (const match of text.matchAll(ddPrefixRegex)) {
    const lat = toSignedNumber(match[2], match[1]);
    const lng = toSignedNumber(match[4], match[3]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].trim(),
        format: 'dd',
        confidence: 'high',
      },
      allowZeroZero
    );
  }

  // 8. UTM coordinates: 48P 492170 1277564 or 48N 492170E 1277564N
  const utmRegex =
    /\b(\d{1,2})\s*([C-HJ-NP-X])\s+(\d{5,7}(?:\.\d+)?)\s*(?:m\s*)?[E]?\s*[,;\s]+\s*(\d{6,8}(?:\.\d+)?)\s*(?:m\s*)?[N]?\b/gi;
  for (const match of text.matchAll(utmRegex)) {
    const zone = Number.parseInt(match[1], 10);
    const band = match[2].toUpperCase();
    const easting = Number.parseFloat(match[3]);
    const northing = Number.parseFloat(match[4]);
    const point = utmToLatLng(zone, band, easting, northing);
    if (point) {
      addCandidate(
        results,
        {
          lat: point.lat,
          lng: point.lng,
          raw: match[0].replace(/\s+/g, ' ').trim(),
          format: 'utm',
          confidence: 'high',
        },
        allowZeroZero
      );
    }
  }

  // 9. Plain signed decimal pair: 11.5564, 104.9282
  const plainDdRegex = new RegExp(
    `(?<![\\d.])([+-]?\\d{1,2}\\.\\d{${minDecimalDigitsForPlainDD},})\\s*[,;|/\\s]+\\s*([+-]?\\d{1,3}\\.\\d{${minDecimalDigitsForPlainDD},})(?![\\d.])`,
    'g'
  );
  for (const match of text.matchAll(plainDdRegex)) {
    const lat = Number.parseFloat(match[1]);
    const lng = Number.parseFloat(match[2]);
    addCandidate(
      results,
      {
        lat,
        lng,
        raw: match[0].trim(),
        format: 'dd',
        confidence: 'medium',
      },
      allowZeroZero
    );
  }

  return results;
}

/**
 * Parses manual coordinate input (accepts DD, DMS, DDM, or UTM).
 */
export function parseManualInput(input: string): CoordinatePoint | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const parsed = parseCoordinatesFromText(trimmed, {
    minDecimalDigitsForPlainDD: 1,
    allowZeroZero: true,
  });
  if (parsed.length === 0) return null;
  return { lat: parsed[0].lat, lng: parsed[0].lng };
}

export function formatDecimal(lat: number, lng: number, precision = 6): string {
  return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
}

function singleAxisToDMS(value: number, posHemi: string, negHemi: string): string {
  const hemi = value >= 0 ? posHemi : negHemi;
  const abs = Math.abs(value);
  let deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  let min = Math.floor(minFloat);
  let sec = (minFloat - min) * 60;

  if (sec >= 59.995) {
    sec = 0;
    min += 1;
  }
  if (min >= 60) {
    min = 0;
    deg += 1;
  }

  return `${deg}°${String(min).padStart(2, '0')}'${sec.toFixed(2).padStart(5, '0')}"${hemi}`;
}

export function formatDMS(lat: number, lng: number): string {
  return `${singleAxisToDMS(lat, 'N', 'S')} ${singleAxisToDMS(lng, 'E', 'W')}`;
}

export function buildGoogleEarthSearchUrl(lat: number, lng: number): string {
  return `https://earth.google.com/web/search/${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildGoogleEarth3DUrl(
  lat: number,
  lng: number,
  altitude = 0,
  distance = 600,
  tilt = 45
): string {
  return `https://earth.google.com/web/@${lat.toFixed(6)},${lng.toFixed(6)},${Math.round(
    altitude
  )}a,${distance}d,35y,0h,${tilt}t,0r`;
}
