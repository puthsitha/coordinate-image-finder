import { createWorker, type LoggerMessage, type Worker } from 'tesseract.js';
import type { ParsedCoordinate } from '../types';
import { parseCoordinatesFromText } from './coordinateParser';

export interface OcrExtractionResult {
  text: string;
  candidates: ParsedCoordinate[];
}

let workerPromise: Promise<Worker> | null = null;
let activeProgressHandler: ((progress: number) => void) | null = null;

async function getOcrWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = createWorker('eng', 1, {
      logger: (message: LoggerMessage) => {
        if (
          activeProgressHandler &&
          typeof message.progress === 'number' &&
          message.status === 'recognizing text'
        ) {
          activeProgressHandler(Math.round(message.progress * 100));
        }
      },
    });
  }
  return workerPromise;
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image for OCR'));
    img.src = url;
  });
}

function renderResizedCanvas(img: HTMLImageElement, maxDimension = 1800): HTMLCanvasElement {
  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, width, height);
  }
  return canvas;
}

function renderHighContrastBand(
  source: HTMLCanvasElement,
  yRatioStart: number,
  yRatioHeight: number
): HTMLCanvasElement {
  const sy = Math.floor(source.height * yRatioStart);
  const sh = Math.max(1, Math.floor(source.height * yRatioHeight));
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.drawImage(source, 0, sy, source.width, sh, 0, 0, source.width, sh);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Boost luminance contrast for light/dark watermarks over busy photo backgrounds
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const contrasted = gray > 150 ? 255 : gray < 95 ? 0 : (gray - 95) * (255 / 55);
    data[i] = contrasted;
    data[i + 1] = contrasted;
    data[i + 2] = contrasted;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export async function extractOcrCoordinates(
  file: File,
  onProgress?: (progress: number) => void
): Promise<OcrExtractionResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const fullCanvas = renderResizedCanvas(img);
    const worker = await getOcrWorker();

    // Pass 1: full image
    activeProgressHandler = (p) => onProgress?.(Math.min(70, Math.round(p * 0.7)));
    onProgress?.(5);
    const fullResult = await worker.recognize(fullCanvas);
    let combinedText = fullResult.data.text.trim();
    let candidates = parseCoordinatesFromText(combinedText);

    // Pass 2: high-contrast bottom & top watermark bands if nothing found yet
    if (candidates.length === 0) {
      activeProgressHandler = (p) => onProgress?.(70 + Math.round(p * 0.15));
      const bottomBand = renderHighContrastBand(fullCanvas, 0.65, 0.35);
      const bottomResult = await worker.recognize(bottomBand);

      activeProgressHandler = (p) => onProgress?.(85 + Math.round(p * 0.15));
      const topBand = renderHighContrastBand(fullCanvas, 0, 0.25);
      const topResult = await worker.recognize(topBand);

      const extraTexts = [bottomResult.data.text.trim(), topResult.data.text.trim()].filter(
        Boolean
      );
      if (extraTexts.length > 0) {
        combinedText = [combinedText, ...extraTexts].filter(Boolean).join('\n---\n');
        candidates = parseCoordinatesFromText(combinedText);
      }
    }

    onProgress?.(100);
    return {
      text: combinedText,
      candidates,
    };
  } finally {
    activeProgressHandler = null;
    URL.revokeObjectURL(objectUrl);
  }
}
