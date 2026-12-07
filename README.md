# Coordinate Image Finder

A local browser-based tool for extracting geographic coordinates from images and inspecting them on an interactive map or in Google Earth.

## Features

- **100% Local Processing**: Images are analyzed directly in your browser—nothing is uploaded to an external server.
- **EXIF GPS Extraction**: Reads embedded GPS coordinates, altitude, camera make/model, and capture timestamp using `exifr`.
- **OCR Coordinate Scanning**: Uses local `tesseract.js` OCR to read watermarked or printed coordinates (Decimal Degrees, DMS, DDM, and UTM).
- **Interactive Map Preview**: Preview locations on Satellite or Street tiles via Leaflet and drag the pin to fine-tune before launching Google Earth.
- **Google Earth Integration**: Open the exact pinned coordinate directly in Google Earth Web (Search or 3D View) or copy the shareable link.
- **Bilingual UI**: Switch seamlessly between English (`EN`) and Khmer (`ខ្មែរ`).
- **Theme Support**: `System` (default), `Light`, and `Dark` modes persisted in `localStorage`.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the local Vite development server
- `npm run test` — Run coordinate parser unit tests with Vitest
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — Build the production bundle into `dist/`
