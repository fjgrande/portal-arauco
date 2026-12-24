import type * as GeoJSON from 'geojson';
import { AREA } from '../config/layers';

export const SKIP_ATTR_REGEX =
  /^(objectid|fid|shape|shape_length|shape_area|shape\.star.*|shape\.len.*|globalid|st_area.*|st_length.*|gml_id|bbox)$/i;

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[c] ?? c;
  });
}

export function norm(s: unknown): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function formatAttrValueText(v: unknown): string {
  if (v === null || v === undefined || v === '') return '';
  if (typeof v === 'number' && v > 1e11 && v < 5e12) {
    return new Date(v).toLocaleDateString('es-CL');
  }
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

export function fmtValHtml(v: unknown): string {
  if (v === null || v === undefined || v === '') return '';
  if (typeof v === 'string' && /^https?:\/\//i.test(v)) {
    return `<a href="${esc(v)}" target="_blank" rel="noopener noreferrer">abrir enlace</a>`;
  }
  if (typeof v === 'number' && v > 1e11 && v < 5e12) {
    return esc(new Date(v).toLocaleDateString('es-CL'));
  }
  return esc(v);
}

export function propsTableHtml(props: Record<string, unknown> | null | undefined, max = 30): string {
  const rows = Object.entries(props ?? {})
    .filter(([k, v]) => !SKIP_ATTR_REGEX.test(k) && v !== null && v !== undefined && v !== '' && typeof v !== 'object')
    .slice(0, max);
  if (!rows.length) return '<em>Sin atributos</em>';
  return (
    '<table>' +
    rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${fmtValHtml(v)}</td></tr>`).join('') +
    '</table>'
  );
}

export function isArauco(props: Record<string, unknown> | null | undefined): boolean {
  return Object.entries(props ?? {}).some(
    ([k, v]) => typeof v === 'string' && norm(v) === 'arauco' && !/prov|reg/i.test(k)
  );
}

export function isCaleta(props: Record<string, unknown> | null | undefined): boolean {
  return Object.values(props ?? {}).some((v) => typeof v === 'string' && norm(v).includes('caleta'));
}

export function geomBBox(geom: GeoJSON.Geometry | null | undefined): [number, number, number, number] {
  const b: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  const walk = (coords: unknown): void => {
    if (!Array.isArray(coords) || coords.length === 0) return;
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      const lon = coords[0];
      const lat = coords[1];
      b[0] = Math.min(b[0], lon);
      b[1] = Math.min(b[1], lat);
      b[2] = Math.max(b[2], lon);
      b[3] = Math.max(b[3], lat);
    } else {
      coords.forEach(walk);
    }
  };
  if (!geom) return b;
  if (geom.type === 'GeometryCollection') {
    geom.geometries.forEach((g) => {
      if ('coordinates' in g) walk(g.coordinates);
    });
  } else if ('coordinates' in geom) {
    walk(geom.coordinates);
  }
  return b;
}

export function inArea(bbox: [number, number, number, number]): boolean {
  return !(bbox[2] < AREA[0] || bbox[0] > AREA[2] || bbox[3] < AREA[1] || bbox[1] > AREA[3]);
}

export function gmapsUrl(latlng: { lat: number; lng: number }): string {
  return `https://www.google.com/maps/search/?api=1&query=${latlng.lat.toFixed(6)},${latlng.lng.toFixed(6)}`;
}
