import { describe, expect, it } from 'vitest';
import {
  buildGoogleEarth3DUrl,
  buildGoogleEarthSearchUrl,
  formatDMS,
  formatDecimal,
  parseCoordinatesFromText,
  parseManualInput,
  utmToLatLng,
} from './coordinateParser';

describe('parseCoordinatesFromText', () => {
  it('parses labeled decimal degrees across lines', () => {
    const text = 'GPS Map Camera\nLat: 11.556400\nLong: 104.928200\nPhnom Penh';
    const results = parseCoordinatesFromText(text);
    expect(results).toHaveLength(1);
    expect(results[0].format).toBe('dd');
    expect(results[0].lat).toBeCloseTo(11.5564, 5);
    expect(results[0].lng).toBeCloseTo(104.9282, 5);
  });

  it('parses hemisphere-tagged decimal degrees (postfix and prefix)', () => {
    const postfix = parseCoordinatesFromText('Location: 13.4125° N, 103.8670° E');
    expect(postfix).toHaveLength(1);
    expect(postfix[0].lat).toBeCloseTo(13.4125, 4);
    expect(postfix[0].lng).toBeCloseTo(103.867, 4);

    const prefix = parseCoordinatesFromText('S 33.8688°, E 151.2093°');
    expect(prefix).toHaveLength(1);
    expect(prefix[0].lat).toBeCloseTo(-33.8688, 4);
    expect(prefix[0].lng).toBeCloseTo(151.2093, 4);
  });

  it('parses plain signed decimal coordinates including negative values', () => {
    const results = parseCoordinatesFromText('Pin dropped at -22.951916, -43.210487 near peak');
    expect(results).toHaveLength(1);
    expect(results[0].lat).toBeCloseTo(-22.951916, 5);
    expect(results[0].lng).toBeCloseTo(-43.210487, 5);
  });

  it('parses DMS with smart quotes and OCR noise', () => {
    const noisy = '11º33’23.04” N, 104˚55’41.52” E';
    const results = parseCoordinatesFromText(noisy);
    expect(results).toHaveLength(1);
    expect(results[0].format).toBe('dms');
    expect(results[0].lat).toBeCloseTo(11.5564, 4);
    expect(results[0].lng).toBeCloseTo(104.9282, 4);

    const prefixDms = parseCoordinatesFromText('N 11°33\'23" W 77°02\'10"');
    expect(prefixDms).toHaveLength(1);
    expect(prefixDms[0].lat).toBeCloseTo(11.556389, 4);
    expect(prefixDms[0].lng).toBeCloseTo(-77.036111, 4);
  });

  it('parses DDM (degrees decimal minutes)', () => {
    const results = parseCoordinatesFromText("Coords: 11° 33.384' N, 104° 55.692' E");
    expect(results).toHaveLength(1);
    expect(results[0].format).toBe('ddm');
    expect(results[0].lat).toBeCloseTo(11.5564, 4);
    expect(results[0].lng).toBeCloseTo(104.9282, 4);
  });

  it('parses UTM coordinates including Cambodia zone 48P', () => {
    const results = parseCoordinatesFromText('UTM: 48P 492170 1277564');
    expect(results).toHaveLength(1);
    expect(results[0].format).toBe('utm');
    expect(results[0].lat).toBeCloseTo(11.55695, 4);
    expect(results[0].lng).toBeCloseTo(104.9282, 4);
  });

  it('rejects out-of-range coordinates and non-coordinate numbers', () => {
    const falsePositives = parseCoordinatesFromText(
      'Date 12.07.2026 Price 12.50, 34.00 Invalid 95.1234, 190.5678 Zero 0.0000, 0.0000'
    );
    expect(falsePositives).toHaveLength(0);
  });

  it('deduplicates near-identical candidates', () => {
    const results = parseCoordinatesFromText(
      'Lat: 11.556400, Lng: 104.928200 (11.556400, 104.928200)'
    );
    expect(results).toHaveLength(1);
  });
});

describe('utmToLatLng & parseManualInput', () => {
  it('returns null for invalid UTM zones', () => {
    expect(utmToLatLng(0, 'P', 492170, 1277564)).toBeNull();
    expect(utmToLatLng(61, 'P', 492170, 1277564)).toBeNull();
  });

  it('accepts short decimal inputs and DMS in manual mode', () => {
    expect(parseManualInput('11.5, 104.9')).toEqual({ lat: 11.5, lng: 104.9 });
    expect(parseManualInput('0, 0')).toBeNull();
    expect(parseManualInput('0.0, 0.0')).toEqual({ lat: 0, lng: 0 });
    const dms = parseManualInput('11°33\'23.04"N 104°55\'41.52"E');
    expect(dms).not.toBeNull();
    expect(dms?.lat).toBeCloseTo(11.5564, 4);
  });
});

describe('formatters and Google Earth URL builders', () => {
  it('formats Decimal Degrees and DMS accurately', () => {
    expect(formatDecimal(11.5564, 104.9282)).toBe('11.556400, 104.928200');
    expect(formatDMS(11.5564, -77.036111)).toBe('11°33\'23.04"N 77°02\'10.00"W');
  });

  it('builds Google Earth Web Search and 3D URLs', () => {
    expect(buildGoogleEarthSearchUrl(11.5564, 104.9282)).toBe(
      'https://earth.google.com/web/search/11.556400,104.928200'
    );
    expect(buildGoogleEarth3DUrl(11.5564, 104.9282, 120)).toBe(
      'https://earth.google.com/web/@11.556400,104.928200,120a,600d,35y,0h,45t,0r'
    );
  });
});
