import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, LocateFixed, Map as MapIcon, MapPin } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { CoordinatePoint } from '../types';

interface MapPreviewProps {
  coordinate: CoordinatePoint | null;
  onCoordinateChange: (point: CoordinatePoint) => void;
  t: TranslationDictionary;
}

type MapLayerMode = 'satellite' | 'street';

const DEFAULT_CENTER: [number, number] = [11.5564, 104.9282];
const DEFAULT_ZOOM = 5;
const PIN_ZOOM = 16;

function createPinIcon(): L.DivIcon {
  const svg = `
    <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="18" cy="40" rx="8" ry="3" fill="rgba(0,0,0,0.28)"/>
      <path d="M18 2C9.71573 2 3 8.71573 3 17C3 27.6 16.4 39.2 17.1 39.8C17.6 40.25 18.4 40.25 18.9 39.8C19.6 39.2 33 27.6 33 17C33 8.71573 26.2843 2 18 2Z" fill="#10B981" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="18" cy="17" r="5.5" fill="#FFFFFF"/>
    </svg>
  `;
  return L.divIcon({
    className: 'coord-pin-wrapper',
    html: svg,
    iconSize: [36, 44],
    iconAnchor: [18, 40],
  });
}

export function MapPreview({
  coordinate,
  onCoordinateChange,
  t,
}: MapPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);
  const streetLayerRef = useRef<L.TileLayer | null>(null);
  const onChangeRef = useRef(onCoordinateChange);
  const [layerMode, setLayerMode] = useState<MapLayerMode>('satellite');

  onChangeRef.current = onCoordinateChange;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
    });

    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19,
      }
    );

    const streetLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }
    );

    satelliteLayer.addTo(map);

    mapRef.current = map;
    satelliteLayerRef.current = satelliteLayer;
    streetLayerRef.current = streetLayer;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      satelliteLayerRef.current = null;
      streetLayerRef.current = null;
    };
  }, []);

  // Switch tile layers
  useEffect(() => {
    const map = mapRef.current;
    const sat = satelliteLayerRef.current;
    const street = streetLayerRef.current;
    if (!map || !sat || !street) return;

    if (layerMode === 'satellite') {
      if (map.hasLayer(street)) map.removeLayer(street);
      if (!map.hasLayer(sat)) sat.addTo(map);
    } else {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      if (!map.hasLayer(street)) street.addTo(map);
    }
  }, [layerMode]);

  // Sync marker and viewport when coordinate changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!coordinate) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    const latLng: [number, number] = [coordinate.lat, coordinate.lng];

    if (!markerRef.current) {
      const marker = L.marker(latLng, {
        icon: createPinIcon(),
        draggable: true,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onChangeRef.current({ lat: pos.lat, lng: pos.lng });
      });

      markerRef.current = marker;
      map.flyTo(latLng, PIN_ZOOM, { duration: 0.75 });
    } else {
      const prev = markerRef.current.getLatLng();
      const movedFar =
        Math.abs(prev.lat - coordinate.lat) > 1e-6 ||
        Math.abs(prev.lng - coordinate.lng) > 1e-6;
      markerRef.current.setLatLng(latLng);
      if (movedFar) {
        map.flyTo(latLng, Math.max(map.getZoom(), PIN_ZOOM), {
          duration: 0.6,
        });
      }
    }
  }, [coordinate]);

  const handleRecenter = () => {
    if (!mapRef.current || !coordinate) return;
    mapRef.current.flyTo([coordinate.lat, coordinate.lng], PIN_ZOOM, {
      duration: 0.5,
    });
  };

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Map Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <MapIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.mapTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {coordinate && (
            <button
              type="button"
              onClick={handleRecenter}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              <span>{t.mapRecenter}</span>
            </button>
          )}

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setLayerMode('satellite')}
              aria-pressed={layerMode === 'satellite'}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                layerMode === 'satellite'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Layers className="h-3 w-3" />
              {t.mapSatellite}
            </button>
            <button
              type="button"
              onClick={() => setLayerMode('street')}
              aria-pressed={layerMode === 'street'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                layerMode === 'street'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.mapStreet}
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative isolate z-0 min-h-[380px] flex-1 lg:min-h-[540px]">
        <div ref={containerRef} className="h-full w-full min-h-[380px] lg:min-h-[540px]" />

        {!coordinate && (
          <div className="pointer-events-none absolute inset-0 z-[400] flex items-center justify-center bg-slate-950/35 p-6 backdrop-blur-[2px]">
            <div className="max-w-sm rounded-2xl border border-white/20 bg-white/95 p-5 text-center shadow-lg dark:border-slate-700 dark:bg-slate-900/95">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <MapPin className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.mapEmptyTitle}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {t.mapEmptyDesc}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Hint */}
      <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
        {t.mapDragHint}
      </div>
    </section>
  );
}
