import * as L from 'leaflet';
import type { LayerDef } from '../types/gis';
import { esc, SKIP_ATTR_REGEX } from './formatters';

export const DEFAULT_LABEL_OFFSET: [number, number] = [0, -16];

const PRIORITY_LABEL_KEYS = [
  'nombre',
  'name',
  'titulo',
  'NOMBRE',
  'NAME',
  'TITULO',
  'NOM_OBRA',
  'nom_obra',
  'NOM_PUENTE',
  'PUENTE',
  'NOM_COM',
  'COMUNA',
  'comuna',
  'NOMBRE_MONUMENTO',
  'ESTABLECIMIENTO',
  'LOCALIDAD',
  'CAMINO',
  'ROL',
];

export function extractFeatureLabelText(
  def: LayerDef,
  props: Record<string, unknown> | null | undefined
): string | null {
  if (!props) return null;

  if (def.id === 'atractivos_arauco') {
    const cod = props.codigo ? String(props.codigo).trim() : '';
    const nom = props.nombre ? String(props.nombre).trim() : '';
    const combined = cod && nom ? `${cod} · ${nom}` : nom || cod;
    return combined || null;
  }

  for (const key of PRIORITY_LABEL_KEYS) {
    const val = props[key];
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }

  const entries = Object.entries(props);
  for (const [k, v] of entries) {
    if (
      /nombre|name|titulo|denomin|comuna|obra|puente|caleta|lugar/i.test(k) &&
      typeof v === 'string' &&
      v.trim()
    ) {
      return v.trim();
    }
  }

  for (const [k, v] of entries) {
    if (
      !SKIP_ATTR_REGEX.test(k) &&
      typeof v === 'string' &&
      v.trim() &&
      v.trim().length <= 65 &&
      !/^https?:\/\//i.test(v.trim())
    ) {
      return v.trim();
    }
  }

  return null;
}

export function extractFeatureStableKey(
  layerId: string,
  props: Record<string, unknown> | null | undefined,
  anchor: L.LatLng
): string {
  const idCandidate =
    props?.codigo ??
    props?.OBJECTID ??
    props?.objectid ??
    props?.FID ??
    props?.fid ??
    props?.id ??
    props?.ID;

  if (idCandidate !== undefined && idCandidate !== null && String(idCandidate).trim() !== '') {
    return `${layerId}::id_${String(idCandidate).trim()}`;
  }
  return `${layerId}::ll_${anchor.lat.toFixed(5)}_${anchor.lng.toFixed(5)}`;
}

function buildLeaderSvgMarkup(dx: number, dy: number): string {
  const dist = Math.hypot(dx, dy);
  if (dist <= 22) {
    return '<svg class="map-label-leader" width="0" height="0" style="display:none"></svg>';
  }
  const minX = Math.min(0, dx) - 2;
  const minY = Math.min(0, dy) - 2;
  const svgW = Math.max(4, Math.ceil(Math.abs(dx) + 4));
  const svgH = Math.max(4, Math.ceil(Math.abs(dy) + 4));
  const x1 = -minX;
  const y1 = -minY;
  const x2 = dx - minX;
  const y2 = dy - minY;

  return `<svg class="map-label-leader" width="${svgW}" height="${svgH}" style="position:absolute;left:${minX}px;top:${minY}px;pointer-events:none;overflow:visible">
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#17313B" stroke-width="1.1" stroke-dasharray="2,2" opacity="0.72" />
  </svg>`;
}

export function buildFixedLabelHtml(text: string, dx: number, dy: number): string {
  return `<div class="map-fixed-label-root">
    ${buildLeaderSvgMarkup(dx, dy)}
    <div class="map-fixed-label" title="Arrastra para separar etiquetas · Doble clic para restablecer" style="transform:translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))">${esc(
      text
    )}</div>
  </div>`;
}

export function attachFixedLabelDragHandler(
  marker: L.Marker,
  featureKey: string,
  initialOffset: [number, number],
  onCommitOffset: (key: string, offset: [number, number]) => void
): void {
  const setup = () => {
    const el = marker.getElement();
    if (!el) return;
    const pill = el.querySelector('.map-fixed-label') as HTMLElement | null;
    const root = el.querySelector('.map-fixed-label-root') as HTMLElement | null;
    if (!pill || !root) return;

    let curDx = initialOffset[0];
    let curDy = initialOffset[1];

    const applyDomOffset = (nx: number, ny: number) => {
      pill.style.transform = `translate(calc(-50% + ${nx}px), calc(-50% + ${ny}px))`;
      const oldSvg = root.querySelector('.map-label-leader');
      if (oldSvg) {
        oldSvg.outerHTML = buildLeaderSvgMarkup(nx, ny);
      }
    };

    pill.onpointerdown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const baseDx = curDx;
      const baseDy = curDy;
      const rect = pill.getBoundingClientRect();
      const cssScale = pill.offsetWidth > 0 ? rect.width / pill.offsetWidth || 1 : 1;
      let moved = false;

      const onMove = (ev: PointerEvent) => {
        const deltaX = (ev.clientX - startX) / cssScale;
        const deltaY = (ev.clientY - startY) / cssScale;
        if (Math.abs(deltaX) > 1 || Math.abs(deltaY) > 1) {
          moved = true;
        }
        curDx = Math.round(baseDx + deltaX);
        curDy = Math.round(baseDy + deltaY);
        applyDomOffset(curDx, curDy);
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (moved) {
          onCommitOffset(featureKey, [curDx, curDy]);
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };

    pill.ondblclick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      curDx = DEFAULT_LABEL_OFFSET[0];
      curDy = DEFAULT_LABEL_OFFSET[1];
      applyDomOffset(curDx, curDy);
      onCommitOffset(featureKey, DEFAULT_LABEL_OFFSET);
    };
  };

  if (marker.getElement()) {
    setup();
  } else {
    marker.once('add', setup);
  }
}
