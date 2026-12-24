import * as L from 'leaflet';
import type * as GeoJSON from 'geojson';

export interface VectorSubLayer extends L.Layer {
  feature?: GeoJSON.Feature;
  getBounds?: () => L.LatLngBounds;
  getLatLng?: () => L.LatLng;
}

export interface InspectableLeafletLayer extends L.Layer {
  getBounds?: () => L.LatLngBounds;
  eachFeature?: (fn: (sub: VectorSubLayer) => void) => void;
  eachLayer?: (fn: (sub: VectorSubLayer) => void) => void;
  setParams?: (params: Record<string, string>, noRedraw?: boolean) => void;
}

const primaryLayers = new Map<string, InspectableLeafletLayer>();
const listeners = new Set<() => void>();

export function registerPrimaryLayer(id: string, layer: InspectableLeafletLayer | null): void {
  if (layer) {
    primaryLayers.set(id, layer);
  } else {
    primaryLayers.delete(id);
  }
  listeners.forEach((cb) => cb());
}

export function notifyPrimaryLayerDataChanged(): void {
  listeners.forEach((cb) => cb());
}

export function subscribePrimaryLayers(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getPrimaryLayer(id: string): InspectableLeafletLayer | undefined {
  return primaryLayers.get(id);
}

export function extractLeafletFeatures(id: string): VectorSubLayer[] {
  const lyr = primaryLayers.get(id);
  if (!lyr) return [];
  const out: VectorSubLayer[] = [];
  if (typeof lyr.eachFeature === 'function') {
    lyr.eachFeature((sub) => {
      if (sub.feature) out.push(sub);
    });
  } else if (typeof lyr.eachLayer === 'function') {
    lyr.eachLayer((sub) => {
      if (sub.feature) out.push(sub);
    });
  }
  return out;
}

export function computeLayerBounds(id: string): L.LatLngBounds | null {
  const lyr = primaryLayers.get(id);
  if (!lyr) return null;
  if (typeof lyr.getBounds === 'function') {
    try {
      const b = lyr.getBounds();
      if (b && b.isValid()) return b;
    } catch {
      // fall through to feature walk
    }
  }
  const feats = extractLeafletFeatures(id);
  let bounds: L.LatLngBounds | null = null;
  for (const sub of feats) {
    let subBounds: L.LatLngBounds | null = null;
    if (typeof sub.getBounds === 'function') {
      subBounds = sub.getBounds();
    } else if (typeof sub.getLatLng === 'function') {
      const ll = sub.getLatLng();
      subBounds = L.latLngBounds([ll, ll]);
    }
    if (subBounds && subBounds.isValid()) {
      bounds = bounds ? bounds.extend(subBounds) : L.latLngBounds(subBounds.getSouthWest(), subBounds.getNorthEast());
    }
  }
  return bounds;
}
