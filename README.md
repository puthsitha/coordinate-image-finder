<div align="center">

<img src="./public/logo.svg" alt="Coordinate Image Finder Logo" width="88" height="88" />

# Coordinate Image Finder

**Extract GPS & watermarked coordinates from any image — preview on an interactive map and launch straight into Google Earth.**

*100% local in-browser processing • English (`EN`) & Khmer (`ខ្មែរ`) • System / Light / Dark Themes*

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/OCR-Tesseract.js-10B981?style=for-the-badge" alt="Tesseract.js OCR" />
  <img src="https://img.shields.io/badge/Privacy-100%25_Local-059669?style=for-the-badge" alt="100% Local Processing" />
</p>

</div>

---

## Preview

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshot-dark.png" />
    <img src="./docs/screenshot-light.png" alt="Coordinate Image Finder Web App Preview" width="100%" />
  </picture>
</div>

<details>
<summary><strong>View both Light &amp; Dark Mode screenshots</strong></summary>

<br />

| Light Mode | Dark Mode |
| :---: | :---: |
| <img src="./docs/screenshot-light.png" alt="Light Mode" width="100%" /> | <img src="./docs/screenshot-dark.png" alt="Dark Mode" width="100%" /> |

</details>

---

## Key Features

- **Dual Extraction Engine (`Auto` / `EXIF` / `OCR`)**
  - **EXIF GPS Metadata (`exifr`)**: Instantly extracts embedded coordinates, altitude, camera heading, camera make/model, and capture timestamp from photos.
  - **Local OCR Scanning (`tesseract.js`)**: Reads watermarked or printed coordinates from screenshots and GPS camera photos using a two-pass scan (full image + high-contrast top/bottom bands).
- **Interactive Map Preview (`Leaflet`)**
  - Switch between **Satellite** (Esri World Imagery) and **Street** (OpenStreetMap) layers.
  - **Draggable pin**: Fine-tune the exact location on the map before launching Google Earth.
- **Direct Google Earth Web Workflow**
  - **Open in Google Earth**: Jumps directly to the pinned coordinate in Google Earth Web.
  - **3D View in Earth**: Opens an angled 3D camera view using altitude when available.
  - **Copy Formats & Links**: One-click copy for Decimal Degrees (`DD`), `DMS`, or the Google Earth URL.
- **Multi-Image Queue & Clipboard Paste**
  - Drag and drop multiple images, pick files, or paste screenshots directly with `Ctrl+V` / `Cmd+V`.
- **Bilingual Interface (`en` / `km`)**
  - Full English and Khmer (`ខ្មែរ`) UI translation with `Noto Sans Khmer` typography support.
- **Theme Support (`system` / `light` / `dark`)**
  - Defaults to your OS `system` preference and lets you switch to `light` or `dark` at any time (persisted in `localStorage` without flash on reload).
- **100% Private & Local**
  - All EXIF parsing and OCR recognition run inside your browser — images never leave your machine.

---

## Supported Coordinate Formats

Both the **OCR detector** and **Manual Coordinate Entry** automatically parse and normalize:

| Format | Code | Example Input |
| :--- | :---: | :--- |
| **Decimal Degrees** | `DD` | `11.556400, 104.928200` / `Lat: 11.5564, Lng: 104.9282` / `13.4125° N, 103.8670° E` |
| **Degrees Minutes Seconds** | `DMS` | `11°33'23.04"N 104°55'41.52"E` / `N 11°33'23" E 104°55'41"` |
| **Degrees Decimal Minutes** | `DDM` | `11° 33.384' N, 104° 55.692' E` |
| **Universal Transverse Mercator** | `UTM` | `48P 492170 1277564` / `48N 492170E 1277564N` |

---

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/coordinate-image-finder.git
cd coordinate-image-finder

# 2. Install dependencies
npm install

# 3. Start the local dev server
npm run dev
```

Open **`http://localhost:5173/`** in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run test` | Run coordinate parser unit tests with Vitest |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **EXIF Parsing**: `exifr`
- **Local OCR**: `tesseract.js`
- **Map Preview**: `leaflet` (Esri World Imagery & OpenStreetMap)
- **Testing**: `vitest`

---

## Project Structure

```text
coordinate-image-finder/
├── docs/
│   ├── screenshot-light.png     # Web app preview (Light mode)
│   └── screenshot-dark.png      # Web app preview (Dark mode)
├── public/
│   └── logo.svg                 # App logo & favicon
├── src/
│   ├── components/              # Header, Dropzone, Details, Coordinate & Map panels
│   ├── hooks/                   # useLanguage (en/km) & useTheme (system/light/dark)
│   ├── i18n/                    # English & Khmer translations
│   └── utils/                   # EXIF extractor, OCR scanner, coordinate parser & tests
├── index.html
└── package.json
```
