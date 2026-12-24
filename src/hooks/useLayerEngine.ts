import { useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import * as esri from 'esri-leaflet';
import type * as GeoJSON from 'geojson';
import { AREA } from '../config/layers';
import {
  ATRACTIVO_COLORS,
  type AtractivoCategoria,
  type AtractivoProperties,
  renderAtractivoFichaPopupHtml,
} from '../data/atractivosArauco';
import { useGisStore } from '../store/useGisStore';
import type { LayerDef, LayerGroup } from '../types/gis';
import {
  esc,
  gmapsUrl,
  isArauco,
  isCaleta,
  propsTableHtml,
} from '../utils/formatters';
import {
  type InspectableLeafletLayer,
  notifyPrimaryLayerDataChanged,
  registerPrimaryLayer,
  type VectorSubLayer,
} from '../utils/featureRegistry';
import {
  attachFixedLabelDragHandler,
  buildFixedLabelHtml,
  DEFAULT_LABEL_OFFSET,
  extractFeatureLabelText,
  extractFeatureStableKey,
} from '../utils/labelUtils';

interface MountedEntry {
  def: LayerDef;
  pane: string;
  layer: InspectableLeafletLayer;
  isVector: boolean;
  wmsUrl?: string;
  wmsNames?: string[];
}

interface ArcLegendJson {
  layers?: {
    layerId: number;
    layerName: string;
    legend: {
      label: string;
      contentType: string;
      imageData: string;
    }[];
  }[];
}

const arcLegendCache = new Map<string, ArcLegendJson>();

async function fetchArcLegend(url: string): Promise<ArcLegendJson> {
  const baseUrl = url.replace(/\/\d+$/, '');
  const cached = arcLegendCache.get(baseUrl);
  if (cached) return cached;
  const r = await fetch(`${baseUrl}/legend?f=json`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as ArcLegendJson;
  if (!j.layers) throw new Error('Sin leyenda');
  arcLegendCache.set(baseUrl, j);
  return j;
}

async function fetchWmsLayerNames(url: string): Promise<string[]> {
  const sep = url.includes('?') ? '&' : '?';
  const r = await fetch(`${url}${sep}service=WMS&version=1.3.0&request=GetCapabilities`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const xmlText = await r.text();
  const x = new DOMParser().parseFromString(xmlText, 'text/xml');
  const leafLayers = Array.from(x.getElementsByTagName('Layer')).filter(
    (l) => l.getElementsByTagName('Layer').length === 0
  );
  const names = leafLayers
    .map((l) => Array.from(l.children).find((c) => c.localName === 'Name')?.textContent?.trim())
    .filter((n): n is string => Boolean(n));
  if (!names.length) throw new Error('GetCapabilities sin capas');
  return names;
}

function centerOfSubLayer(l: VectorSubLayer): L.LatLng {
  if (typeof l.getLatLng === 'function') return l.getLatLng();
  if (typeof l.getBounds === 'function') return l.getBounds().getCenter();
  return L.latLng(-37.22, -73.36);
}

function buildFeatureStyle(def: LayerDef, pane: string) {
  return (feature?: GeoJSON.Feature): L.PathOptions => {
    const base: L.PathOptions = {
      pane,
      bubblingMouseEvents: false,
      color: def.style?.color ?? '#1F5F7A',
      weight: def.style?.weight ?? 2,
      dashArray: def.style?.dashArray,
      fillColor: def.style?.fillColor ?? def.style?.color ?? '#1F5F7A',
      fillOpacity: def.style?.fillOpacity ?? (def.geom === 'poly' ? 0.2 : 0),
    };
    if (def.id === 'comunas' && isArauco(feature?.properties as Record<string, unknown> | undefined)) {
      return {
        ...base,
        color: '#C8553D',
        weight: 3,
        dashArray: undefined,
        fillColor: '#C8553D',
        fillOpacity: 0.06,
      };
    }
    return base;
  };
}

function buildPointToLayer(def: LayerDef, pane: string) {
  return (feature: GeoJSON.Feature, latlng: L.LatLng): L.Layer => {
    const baseRadius = Math.max(6.5, def.style?.radius ?? 6.5);
    const baseColor = def.style?.color ?? '#1F5F7A';
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const cal = Boolean(def.caleta && isCaleta(props));
    const finalRadius = cal ? baseRadius + 1.5 : baseRadius;
    const diameter = Math.round(finalRadius * 2);

    let fillColor = cal ? '#F0AD1A' : baseColor;
    if (def.id === 'atractivos_arauco') {
      const cat = props.categoria as AtractivoCategoria | undefined;
      fillColor = (cat && ATRACTIVO_COLORS[cat]) || ATRACTIVO_COLORS.Natural;
    }

    const icon = L.divIcon({
      className: '',
      html: `<div class="vec-pt-marker" style="width:${diameter}px;height:${diameter}px;background:${fillColor}"></div>`,
      iconSize: [diameter, diameter],
      iconAnchor: [diameter / 2, diameter / 2],
      popupAnchor: [0, -Math.round(diameter / 2)],
    });

    const marker = L.marker(latlng, {
      pane,
      icon,
      keyboard: false,
    });

    if (def.id === 'atractivos_arauco' && props.codigo && props.nombre) {
      marker.bindTooltip(`${String(props.codigo)} · ${String(props.nombre)}`, {
        direction: 'top',
        offset: [0, -8],
      });
      marker.on('mouseover', () => {
        if (useGisStore.getState().layerLabels[def.id]) {
          marker.closeTooltip();
        }
      });
    } else {
      const hoverLabel = extractFeatureLabelText(def, props);
      if (hoverLabel) {
        marker.bindTooltip(hoverLabel, {
          direction: 'top',
          offset: [0, -8],
        });
        marker.on('mouseover', () => {
          if (useGisStore.getState().layerLabels[def.id]) {
            marker.closeTooltip();
          }
        });
      }
    }

    return marker;
  };
}

function bindVectorPopup(
  layer: L.GeoJSON | esri.FeatureLayer,
  def: LayerDef
): void {
  if (def.id === 'atractivos_arauco') {
    layer.bindPopup(
      (sub: L.Layer) => {
        const vSub = sub as VectorSubLayer;
        const props = (vSub.feature?.properties ?? {}) as unknown as AtractivoProperties;
        const ll = centerOfSubLayer(vSub);
        return renderAtractivoFichaPopupHtml(props, ll.lat, ll.lng);
      },
      {
        maxWidth: 370,
        minWidth: 280,
        className: 'atractivo-ficha-popup',
      }
    );
    return;
  }

  layer.bindPopup(
    (sub: L.Layer) => {
      const vSub = sub as VectorSubLayer;
      const props = (vSub.feature?.properties ?? {}) as Record<string, unknown>;
      const ll = centerOfSubLayer(vSub);
      return `<div class="pp"><h4>${esc(def.name)}</h4>${propsTableHtml(props)}
        <p class="links"><a href="${gmapsUrl(ll)}" target="_blank" rel="noopener noreferrer">Ver en Google Maps</a></p></div>`;
    },
    { maxWidth: 340 }
  );
}

export interface UseLayerEngineOptions {
  isPrimary: boolean;
  allGroups: LayerGroup[];
  activeLayerIds: string[];
  layerOpacities: Record<string, number>;
}

export function useLayerEngine(map: L.Map | null, options: UseLayerEngineOptions): void {
  const { isPrimary, allGroups, activeLayerIds, layerOpacities } = options;

  const mountedRef = useRef<Map<string, MountedEntry>>(new Map());
  const pendingRef = useRef<Set<string>>(new Set());
  const fixedLabelsGroupRef = useRef<L.LayerGroup | null>(null);
  const [vectorDataTick, setVectorDataTick] = useState(0);
  const activeIdsRef = useRef<string[]>(activeLayerIds);
  activeIdsRef.current = activeLayerIds;

  const manualWmsOverrides = useGisStore((s) => s.manualWmsOverrides);
  const identifyEnabled = useGisStore((s) => s.identifyEnabled);
  const layerLabels = useGisStore((s) => s.layerLabels);
  const labelOffsets = useGisStore((s) => s.labelOffsets);
  const setLabelOffset = useGisStore((s) => s.setLabelOffset);
  const updateRuntimeInfo = useGisStore((s) => s.updateRuntimeInfo);
  const setAraucoBounds = useGisStore((s) => s.setAraucoBounds);
  const showToast = useGisStore((s) => s.showToast);

  // Asegurar panes con orden determinístico (raster < polígonos/líneas < puntos)
  useEffect(() => {
    if (!map) return;
    let zRaster = 300;
    let zVector = 450;
    let zPoint = 560;

    allGroups.forEach((g) => {
      g.layers.forEach((def) => {
        const paneName = `p_${def.id}`;
        let pane = map.getPane(paneName);
        if (!pane) {
          pane = map.createPane(paneName);
        }
        const isVec =
          def.kind === 'feature' || def.kind === 'wfs' || def.kind === 'geojson';
        const z = !isVec ? zRaster++ : def.geom === 'pt' ? zPoint++ : zVector++;
        pane.style.zIndex = String(z);
        const op = layerOpacities[def.id] ?? def.opacity ?? 1;
        pane.style.opacity = String(op);
      });
    });
  }, [map, allGroups, layerOpacities]);

  // Aplicar cambios manuales de nombre de capa WMS
  useEffect(() => {
    if (!map) return;
    Object.entries(manualWmsOverrides).forEach(([id, layersStr]) => {
      const entry = mountedRef.current.get(id);
      if (entry && typeof entry.layer.setParams === 'function' && layersStr.trim()) {
        entry.layer.setParams({ layers: layersStr.trim() });
        const names = layersStr
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        entry.wmsNames = names;
        if (isPrimary) {
          updateRuntimeInfo(id, { wmsNames: names });
        }
      }
    });
  }, [map, manualWmsOverrides, isPrimary, updateRuntimeInfo]);

  // Sincronización principal de capas activas
  useEffect(() => {
    if (!map) return;

    const allDefsMap = new Map<string, LayerDef>();
    allGroups.forEach((g) => g.layers.forEach((l) => allDefsMap.set(l.id, l)));

    // 1. Desmontar capas desactivadas o eliminadas
    for (const [id, entry] of Array.from(mountedRef.current.entries())) {
      if (!activeLayerIds.includes(id) || !allDefsMap.has(id)) {
        map.removeLayer(entry.layer);
        mountedRef.current.delete(id);
        if (isPrimary) registerPrimaryLayer(id, null);
      }
    }

    const reportStatus = (
      id: string,
      status: '' | 'loading' | 'ok' | 'warn' | 'error',
      message?: string,
      extra?: Record<string, unknown>
    ) => {
      if (!isPrimary) return;
      updateRuntimeInfo(id, { status, message, ...extra });
    };

    const loadArcRestLegend = async (def: LayerDef) => {
      if (!isPrimary) return;
      try {
        const j = await fetchArcLegend(def.url);
        const wantId = def.url.match(/\/(\d+)$/)?.[1];
        const filtered = (j.layers ?? [])
          .filter((l) => wantId === undefined || String(l.layerId) === wantId)
          .slice(0, 12)
          .map((l) => ({
            layerName: l.layerName,
            items: l.legend.slice(0, 10).map((it) => ({
              label: it.label || '',
              dataUri: `data:${it.contentType};base64,${it.imageData}`,
            })),
          }));
        updateRuntimeInfo(def.id, { arcLegendGroups: filtered });
      } catch {
        // Servidor no expone /legend JSON o restringe CORS
      }
    };

    const wireRasterEvents = (lyr: L.Layer, def: LayerDef) => {
      let timer: ReturnType<typeof setTimeout> | null = null;
      lyr.on('loading', () => {
        reportStatus(def.id, 'loading', 'Cargando…');
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          reportStatus(def.id, 'warn', 'El servidor tarda en responder');
        }, 20000);
      });
      lyr.on('load', () => {
        if (timer) clearTimeout(timer);
        reportStatus(def.id, 'ok', 'Servicio respondiendo');
      });
      lyr.on('tileerror', () => {
        reportStatus(def.id, 'warn', 'Algunas teselas fallaron', { corsWarning: true });
      });
      lyr.on('requesterror', (ev: L.LeafletEvent & { message?: string }) => {
        if (timer) clearTimeout(timer);
        reportStatus(def.id, 'error', `No responde: ${ev.message || 'error de red'}`);
      });
    };

    const createWmsInstance = async (
      def: LayerDef,
      urlOverride?: string
    ): Promise<{ layer: InspectableLeafletLayer; wmsUrl: string; wmsNames: string[] }> => {
      const targetUrl = (urlOverride || def.url).split('?')[0];
      const manualOverride = useGisStore.getState().manualWmsOverrides[def.id];
      let names: string[] = [];
      let corsOk = false;

      if (manualOverride) {
        names = manualOverride.split(',').map((s) => s.trim()).filter(Boolean);
      } else if (def.wmsLayers) {
        names = def.wmsLayers.split(',').map((s) => s.trim()).filter(Boolean);
        corsOk = targetUrl.includes('gibs.earthdata.nasa.gov');
      } else {
        try {
          names = await fetchWmsLayerNames(targetUrl);
          corsOk = true;
        } catch {
          const ws = targetUrl.split('/geoserver/')[1]?.split('/')[0] || def.id;
          names = [ws];
          if (isPrimary) {
            updateRuntimeInfo(def.id, {
              manualWmsPrompt: true,
              corsWarning: true,
            });
          }
        }
      }

      const pane = `p_${def.id}`;
      const wmsOptions: L.WMSOptions & { crossOrigin?: boolean | string } = {
        layers: names.join(','),
        format: 'image/png',
        transparent: true,
        version: '1.1.1',
        pane,
        attribution: esc(def.inst),
      };
      if (corsOk) {
        wmsOptions.crossOrigin = 'anonymous';
      }

      const lyr = L.tileLayer.wms(targetUrl, wmsOptions) as unknown as InspectableLeafletLayer;
      wireRasterEvents(lyr, def);

      if (isPrimary) {
        updateRuntimeInfo(def.id, {
          wmsUrl: targetUrl,
          wmsNames: names,
          isVector: false,
          mode: 'imagen (WMS)',
          corsWarning: !corsOk,
        });
      }

      return { layer: lyr, wmsUrl: targetUrl, wmsNames: names };
    };

    const instantiateLayer = async (def: LayerDef) => {
      const pane = `p_${def.id}`;
      pendingRef.current.add(def.id);
      reportStatus(def.id, 'loading', 'Conectando…');

      try {
        let createdLayer: InspectableLeafletLayer | null = null;
        let isVector = false;
        let wmsUrl: string | undefined;
        let wmsNames: string[] | undefined;

        if (def.kind === 'feature') {
          isVector = true;
          const fl = esri.featureLayer({
            url: def.url,
            pane,
            minZoom: def.minZoom,
            simplifyFactor: 0.35,
            precision: 6,
            style: buildFeatureStyle(def, pane),
            pointToLayer: buildPointToLayer(def, pane),
          });
          bindVectorPopup(fl, def);

          fl.on('loading', () => reportStatus(def.id, 'loading', 'Cargando entidades…'));
          fl.on('load', () => {
            reportStatus(def.id, 'ok', 'Servicio vectorial respondiendo', {
              isVector: true,
              mode: 'vector',
            });
            if (isPrimary && def.id === 'comunas') {
              let found = false;
              fl.eachFeature((sub) => {
                if (!found && sub.feature && isArauco(sub.feature.properties as Record<string, unknown>)) {
                  if (typeof sub.getBounds === 'function') {
                    const b = sub.getBounds();
                    if (b.isValid()) {
                      found = true;
                      setAraucoBounds([
                        [b.getSouth(), b.getWest()],
                        [b.getNorth(), b.getEast()],
                      ]);
                    }
                  }
                }
              });
            }
            if (isPrimary) notifyPrimaryLayerDataChanged();
            setVectorDataTick((t) => t + 1);
          });

          let fellBack = false;
          fl.on('requesterror', (ev: L.LeafletEvent & { message?: string }) => {
            if (fellBack) return;
            fellBack = true;
            const match = def.url.match(/^(.*\/MapServer)\/(\d+)$/);
            if (match && activeIdsRef.current.includes(def.id)) {
              map.removeLayer(fl);
              const dyn = esri.dynamicMapLayer({
                url: match[1],
                layers: [Number(match[2])],
                f: 'image',
                pane,
                opacity: 1,
              }) as unknown as InspectableLeafletLayer;
              wireRasterEvents(dyn, def);
              dyn.addTo(map);
              mountedRef.current.set(def.id, {
                def,
                pane,
                layer: dyn,
                isVector: false,
              });
              if (isPrimary) {
                registerPrimaryLayer(def.id, dyn);
                reportStatus(
                  def.id,
                  'warn',
                  'Modo imagen: el servidor no permitió consultas vectoriales directas',
                  { isVector: false, mode: 'imagen', corsWarning: true }
                );
                void loadArcRestLegend(def);
              }
            } else {
              reportStatus(def.id, 'error', `No responde: ${ev.message || 'error de red o CORS'}`);
            }
          });

          createdLayer = fl as unknown as InspectableLeafletLayer;
          if (isPrimary) updateRuntimeInfo(def.id, { isVector: true, mode: 'vector' });
        } else if (def.kind === 'dynamic') {
          isVector = false;
          const dyn = esri.dynamicMapLayer({
            url: def.url,
            f: 'image',
            pane,
            opacity: 1,
          }) as unknown as InspectableLeafletLayer;
          wireRasterEvents(dyn, def);
          createdLayer = dyn;
          if (isPrimary) {
            updateRuntimeInfo(def.id, { isVector: false, mode: 'imagen', corsWarning: true });
            void loadArcRestLegend(def);
          }
        } else if (def.kind === 'wms') {
          isVector = false;
          const res = await createWmsInstance(def);
          createdLayer = res.layer;
          wmsUrl = res.wmsUrl;
          wmsNames = res.wmsNames;
        } else if (def.kind === 'wfs') {
          try {
            const sep = def.url.includes('?') ? '&' : '?';
            const r = await fetch(`${def.url}${sep}service=WFS&version=1.1.0&request=GetCapabilities`);
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const x = new DOMParser().parseFromString(await r.text(), 'text/xml');
            const typeName = Array.from(x.getElementsByTagName('FeatureType'))
              .map((f) => Array.from(f.children).find((c) => c.localName === 'Name')?.textContent?.trim())
              .filter((n): n is string => Boolean(n))[0];
            if (!typeName) throw new Error('Sin FeatureType en WFS');

            const q = `${def.url}${sep}service=WFS&version=1.1.0&request=GetFeature&typeName=${encodeURIComponent(
              typeName
            )}&outputFormat=application/json&srsName=EPSG:4326&maxFeatures=3000&bbox=${AREA.join(',')},EPSG:4326`;
            const r2 = await fetch(q);
            if (!r2.ok) throw new Error(`HTTP ${r2.status}`);
            const gj = (await r2.json()) as GeoJSON.FeatureCollection;

            const gjLayer = L.geoJSON(gj, {
              pane,
              style: buildFeatureStyle(def, pane),
              pointToLayer: buildPointToLayer(def, pane),
            });
            bindVectorPopup(gjLayer, def);
            createdLayer = gjLayer as unknown as InspectableLeafletLayer;
            isVector = true;
            reportStatus(
              def.id,
              'ok',
              `WFS: ${gj.features?.length ?? 0} entidades en el entorno de Arauco`,
              { isVector: true, mode: 'vector (WFS)' }
            );
          } catch {
            const fallbackWmsUrl = def.url.replace(/\/wfs$/i, '/wms');
            const res = await createWmsInstance(def, fallbackWmsUrl);
            createdLayer = res.layer;
            wmsUrl = res.wmsUrl;
            wmsNames = res.wmsNames;
            isVector = false;
            reportStatus(
              def.id,
              'warn',
              'WFS no disponible desde el navegador; se muestra el WMS del mismo servicio',
              { isVector: false, mode: 'imagen (WMS)' }
            );
          }
        } else if (def.kind === 'geojson') {
          isVector = true;
          const fc: GeoJSON.FeatureCollection = def.geojsonData ?? {
            type: 'FeatureCollection',
            features: [],
          };
          const gjLayer = L.geoJSON(fc, {
            pane,
            style: buildFeatureStyle(def, pane),
            pointToLayer: buildPointToLayer(def, pane),
          });
          bindVectorPopup(gjLayer, def);
          createdLayer = gjLayer as unknown as InspectableLeafletLayer;
          reportStatus(
            def.id,
            'ok',
            `${fc.features.length} entidades vectoriales cargadas`,
            {
              isVector: true,
              mode: def.isCustom ? 'vector (local)' : 'vector',
            }
          );
          if (isPrimary) notifyPrimaryLayerDataChanged();
        }

        pendingRef.current.delete(def.id);

        // Verificar que la capa siga activa al terminar la carga asíncrona
        if (!createdLayer || !activeIdsRef.current.includes(def.id)) {
          return;
        }

        const targetPane = map.getPane(pane);
        if (targetPane) {
          const op = useGisStore.getState().layerOpacities[def.id] ?? def.opacity ?? 1;
          targetPane.style.opacity = String(op);
        }

        createdLayer.addTo(map);
        mountedRef.current.set(def.id, {
          def,
          pane,
          layer: createdLayer,
          isVector,
          wmsUrl,
          wmsNames,
        });
        if (isVector) {
          setVectorDataTick((t) => t + 1);
        }

        if (isPrimary) {
          registerPrimaryLayer(def.id, createdLayer);
          if (def.minZoom && map.getZoom() < def.minZoom) {
            showToast(`${def.name}: acércate hasta zoom ${def.minZoom} para visualizarla`);
          }
        }
      } catch (err) {
        pendingRef.current.delete(def.id);
        const msg = err instanceof Error ? err.message : 'Error desconocido';
        reportStatus(def.id, 'error', `No se pudo crear la capa: ${msg}`);
      }
    };

    // 2. Montar capas activas nuevas
    activeLayerIds.forEach((id) => {
      if (mountedRef.current.has(id) || pendingRef.current.has(id)) return;
      const def = allDefsMap.get(id);
      if (def) {
        void instantiateLayer(def);
      }
    });
  }, [
    map,
    allGroups,
    activeLayerIds,
    isPrimary,
    setAraucoBounds,
    showToast,
    updateRuntimeInfo,
  ]);

  // Sincronización de etiquetas fijas arrastrables para capas vectoriales activas
  useEffect(() => {
    if (!map) return;

    if (!map.getPane('p_fixed_labels')) {
      const lp = map.createPane('p_fixed_labels');
      lp.style.zIndex = '645';
    }

    if (fixedLabelsGroupRef.current) {
      map.removeLayer(fixedLabelsGroupRef.current);
      fixedLabelsGroupRef.current = null;
    }

    const enabledIds = activeLayerIds.filter((id) => Boolean(layerLabels[id]));
    if (enabledIds.length === 0) return;

    const group = L.layerGroup();
    const MAX_LABELS_PER_LAYER = 250;

    enabledIds.forEach((layerId) => {
      const entry = mountedRef.current.get(layerId);
      if (!entry || !entry.isVector) return;

      const subLayers: VectorSubLayer[] = [];
      if (typeof entry.layer.eachFeature === 'function') {
        entry.layer.eachFeature((sub) => {
          if (sub.feature) subLayers.push(sub);
        });
      } else if (typeof entry.layer.eachLayer === 'function') {
        entry.layer.eachLayer((sub) => {
          if (sub.feature) subLayers.push(sub);
        });
      }

      let count = 0;
      for (const sub of subLayers) {
        if (count >= MAX_LABELS_PER_LAYER) break;
        const props = (sub.feature?.properties ?? null) as Record<string, unknown> | null;
        const text = extractFeatureLabelText(entry.def, props);
        if (!text) continue;

        const anchor = centerOfSubLayer(sub);
        const fKey = extractFeatureStableKey(layerId, props, anchor);
        const offset = labelOffsets[fKey] ?? DEFAULT_LABEL_OFFSET;

        const icon = L.divIcon({
          className: '',
          html: buildFixedLabelHtml(text, offset[0], offset[1]),
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const labelMarker = L.marker(anchor, {
          pane: 'p_fixed_labels',
          icon,
          keyboard: false,
        });

        attachFixedLabelDragHandler(labelMarker, fKey, offset, setLabelOffset);
        labelMarker.addTo(group);
        count += 1;
      }
    });

    group.addTo(map);
    fixedLabelsGroupRef.current = group;

    return () => {
      if (fixedLabelsGroupRef.current) {
        map.removeLayer(fixedLabelsGroupRef.current);
        fixedLabelsGroupRef.current = null;
      }
    };
  }, [map, activeLayerIds, layerLabels, labelOffsets, vectorDataTick, setLabelOffset]);

  // Limpieza total al desmontar el mapa
  useEffect(() => {
    const mounted = mountedRef.current;
    const pending = pendingRef.current;
    return () => {
      if (isPrimary) {
        for (const id of mounted.keys()) {
          registerPrimaryLayer(id, null);
        }
      }
      mounted.clear();
      pending.clear();
    };
  }, [map, isPrimary]);

  // Consulta Identify / GetFeatureInfo al hacer clic en capas raster (solo en mapa primario)
  useEffect(() => {
    if (!map || !isPrimary) return;

    const handleMapClick = async (ev: L.LeafletMouseEvent) => {
      if (!identifyEnabled) return;
      const rasterEntries = Array.from(mountedRef.current.values()).filter(
        (e) => !e.isVector && activeIdsRef.current.includes(e.def.id)
      );
      if (!rasterEntries.length) return;

      const pop = L.popup({ maxWidth: 360 })
        .setLatLng(ev.latlng)
        .setContent('<em>Consultando capas de imagen…</em>')
        .openOn(map);

      const queryEntry = (entry: MountedEntry): Promise<string | null> => {
        if (entry.wmsNames && entry.wmsUrl) {
          const size = map.getSize();
          const b = map.getBounds();
          const crs = map.options.crs ?? L.CRS.EPSG3857;
          const sw = crs.project(b.getSouthWest());
          const ne = crs.project(b.getNorthEast());
          const pt = map.latLngToContainerPoint(ev.latlng).round();
          const layersCsv = encodeURIComponent(entry.wmsNames.join(','));
          const u = `${entry.wmsUrl}?service=WMS&version=1.1.1&request=GetFeatureInfo&layers=${layersCsv}&query_layers=${layersCsv}&styles=&srs=EPSG:3857&bbox=${sw.x},${sw.y},${ne.x},${ne.y}&width=${size.x}&height=${size.y}&x=${pt.x}&y=${pt.y}&info_format=application/json&feature_count=5`;
          return fetch(u)
            .then((r) => r.json())
            .then((j: { features?: GeoJSON.Feature[] }) => {
              const feats = j.features ?? [];
              if (!feats.length) return null;
              return feats
                .map(
                  (f) =>
                    `<div class="pp"><h4>${esc(entry.def.name)}</h4>${propsTableHtml(
                      f.properties as Record<string, unknown>
                    )}</div>`
                )
                .join('');
            })
            .catch(() => null);
        }

        const dynLayer = entry.layer as unknown as esri.DynamicMapLayer;
        const serviceUrl = (dynLayer.options?.url || entry.def.url).replace(/\/$/, '');
        const subLayers = dynLayer.options?.layers;
        const layersParam = subLayers ? `visible:${subLayers.join(',')}` : 'visible';

        return new Promise((resolve) => {
          esri
            .identifyFeatures({ url: serviceUrl })
            .on(map)
            .at(ev.latlng)
            .layers(layersParam)
            .tolerance(5)
            .returnGeometry(false)
            .run((err, fc, raw) => {
              if (err || !fc?.features?.length) {
                resolve(null);
                return;
              }
              const html = fc.features
                .slice(0, 5)
                .map((f, idx) => {
                  const subName = raw?.results?.[idx]?.layerName;
                  return `<div class="pp"><h4>${esc(entry.def.name)}${
                    subName ? `: ${esc(subName)}` : ''
                  }</h4>${propsTableHtml(f.properties as Record<string, unknown>, 15)}</div>`;
                })
                .join('');
              resolve(html);
            });
        });
      };

      const results = await Promise.all(rasterEntries.map(queryEntry));
      const combined = results.filter((x): x is string => Boolean(x)).join('');
      pop.setContent(
        combined ||
          '<em>No hay entidades en este punto, o los servidores no permiten consulta remota desde el navegador.</em>'
      );
    };

    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
    };
  }, [map, isPrimary, identifyEnabled]);
}
