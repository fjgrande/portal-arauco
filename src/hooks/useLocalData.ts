import { useCallback, useState } from 'react';
import shp, { type ShpFeatureCollection } from 'shpjs';
import { kml as kmlToGeoJSON } from '@tmcw/togeojson';
import type * as GeoJSON from 'geojson';
import { useGisStore } from '../store/useGisStore';
import type { GeometryKind, LayerDef } from '../types/gis';
import { geomBBox, inArea } from '../utils/formatters';

const LOCAL_PALETTE = ['#D1495B', '#00798C', '#EDAE49', '#30638E', '#6A4C93', '#1B998B'];

function detectGeometryKind(features: GeoJSON.Feature[]): GeometryKind {
  for (const f of features) {
    const t = f.geometry?.type;
    if (!t) continue;
    if (t === 'Point' || t === 'MultiPoint') return 'pt';
    if (t === 'LineString' || t === 'MultiLineString') return 'ln';
    if (t === 'Polygon' || t === 'MultiPolygon') return 'poly';
  }
  return 'poly';
}

function computeCollectionBounds(
  features: GeoJSON.Feature[]
): [[number, number], [number, number]] | null {
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  for (const f of features) {
    if (!f.geometry) continue;
    const b = geomBBox(f.geometry);
    if (Number.isFinite(b[0])) {
      minLon = Math.min(minLon, b[0]);
      minLat = Math.min(minLat, b[1]);
      maxLon = Math.max(maxLon, b[2]);
      maxLat = Math.max(maxLat, b[3]);
    }
  }

  if (!Number.isFinite(minLon)) return null;
  return [
    [minLat, minLon],
    [maxLat, maxLon],
  ];
}

export interface LoadLocalFileOptions {
  clipToArauco?: boolean;
  groupId?: string;
  customColor?: string;
  customName?: string;
  institution?: string;
}

export function useLocalData() {
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const addCustomLayer = useGisStore((s) => s.addCustomLayer);
  const requestFlyTo = useGisStore((s) => s.requestFlyTo);
  const showToast = useGisStore((s) => s.showToast);

  const loadFiles = useCallback(
    async (files: FileList | File[], opts: LoadLocalFileOptions = {}) => {
      const {
        clipToArauco = true,
        groupId = 'custom',
        customColor,
        customName,
        institution = 'Archivo local del usuario',
      } = opts;

      const fileList = Array.from(files);
      if (!fileList.length) return;

      setIsLoadingFile(true);
      try {
        for (const file of fileList) {
          showToast(`Leyendo ${file.name}…`, 8000);
          let collections: Array<GeoJSON.FeatureCollection & { fileName?: string }> = [];

          if (/\.zip$/i.test(file.name)) {
            const parsed = await shp(await file.arrayBuffer());
            collections = Array.isArray(parsed) ? parsed : [parsed as ShpFeatureCollection];
          } else if (/\.kml$/i.test(file.name)) {
            const text = await file.text();
            const xml = new DOMParser().parseFromString(text, 'text/xml');
            const fc = kmlToGeoJSON(xml) as GeoJSON.FeatureCollection;
            collections = [fc];
          } else {
            const text = await file.text();
            const parsed = JSON.parse(text) as GeoJSON.FeatureCollection | GeoJSON.Feature;
            if (parsed.type === 'FeatureCollection') {
              collections = [parsed];
            } else if (parsed.type === 'Feature') {
              collections = [{ type: 'FeatureCollection', features: [parsed] }];
            } else {
              throw new Error('El JSON no corresponde a un GeoJSON FeatureCollection válido');
            }
          }

          let lastBounds: [[number, number], [number, number]] | null = null;
          const existingCount = useGisStore.getState().customLayers.length;

          collections.forEach((fc, idx) => {
            const rawFeatures = fc.features ?? [];
            const total = rawFeatures.length;
            const filtered = clipToArauco
              ? rawFeatures.filter((f) => f.geometry && inArea(geomBBox(f.geometry)))
              : rawFeatures;

            const color =
              customColor || LOCAL_PALETTE[(existingCount + idx) % LOCAL_PALETTE.length];
            const cleanBaseName = (fc.fileName || file.name).replace(
              /\.(zip|geojson|json|kml)$/i,
              ''
            );
            const finalName =
              customName && collections.length === 1
                ? customName
                : customName
                  ? `${customName} (${cleanBaseName})`
                  : cleanBaseName;

            const geom = detectGeometryKind(filtered.length ? filtered : rawFeatures);
            const id = `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

            const layerDef: LayerDef = {
              id,
              name: finalName,
              inst: institution,
              kind: 'geojson',
              url: `local://${file.name}`,
              on: true,
              opacity: 1,
              prio: '—',
              geom,
              style: {
                color,
                weight: geom === 'ln' ? 2.5 : 2,
                fillColor: color,
                fillOpacity: geom === 'poly' ? 0.22 : 0.9,
                radius: 6,
              },
              geojsonData: {
                type: 'FeatureCollection',
                features: filtered,
              },
              isCustom: true,
              featureCount: filtered.length,
              totalUnclippedCount: total,
              note: `Cargada localmente desde ${file.name} (${filtered.length} de ${total} entidades${
                clipToArauco ? ' en el entorno de Arauco' : ''
              }).`,
            };

            addCustomLayer(groupId, layerDef);
            const b = computeCollectionBounds(filtered);
            if (b) lastBounds = b;
          });

          if (lastBounds) {
            requestFlyTo({ bounds: lastBounds, maxZoom: 15 });
          }
          showToast(`Capa cargada correctamente desde ${file.name}`);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Formato inválido';
        showToast(
          `No se pudo leer el archivo: ${msg}. Usa .zip (Shapefile con .shp/.dbf/.prj), .geojson o .kml.`,
          7000
        );
      } finally {
        setIsLoadingFile(false);
      }
    },
    [addCustomLayer, requestFlyTo, showToast]
  );

  return { loadFiles, isLoadingFile };
}
