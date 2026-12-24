import type { PaperOrientation, PaperSize } from '../types/gis';

export interface SheetMetrics {
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
  cssPageKeyword: string;
}

const BASE_SIZES_MM: Record<PaperSize, { shortMm: number; longMm: number; cssKeyword: string }> = {
  A4: { shortMm: 210, longMm: 297, cssKeyword: 'A4' },
  A3: { shortMm: 297, longMm: 420, cssKeyword: 'A3' },
  Letter: { shortMm: 215.9, longMm: 279.4, cssKeyword: 'letter' },
  Legal: { shortMm: 215.9, longMm: 355.6, cssKeyword: 'legal' },
};

const PX_PER_MM = 96 / 25.4;

export function getSheetMetrics(size: PaperSize, orientation: PaperOrientation): SheetMetrics {
  const spec = BASE_SIZES_MM[size];
  const widthMm = orientation === 'landscape' ? spec.longMm : spec.shortMm;
  const heightMm = orientation === 'landscape' ? spec.shortMm : spec.longMm;
  return {
    widthMm,
    heightMm,
    widthPx: Math.round(widthMm * PX_PER_MM),
    heightPx: Math.round(heightMm * PX_PER_MM),
    cssPageKeyword: `${spec.cssKeyword} ${orientation}`,
  };
}
