import { useEffect, useMemo, useRef, useState } from 'react';
import * as L from 'leaflet';
import { BASEMAPS } from '../../config/basemaps';
import { HOME } from '../../config/layers';
import { useLayerEngine } from '../../hooks/useLayerEngine';
import { buildMergedGroups, type FlyToRequest, useGisStore } from '../../store/useGisStore';
import { ClimateLayer } from '../climate/ClimateLayer';
import styles from './Map.module.css';

export interface MapCanvasProps {
  role?: 'primary' | 'inset';
  center: [number, number];
  zoom: number;
  basemapId: string;
  activeLayerIds: string[];
  interactive?: boolean;
  showZoomControl?: boolean;
  showLeafletScale?: boolean;
  showAttribution?: boolean;
  flyToRequest?: FlyToRequest | null;
  className?: string;
  onViewChange?: (center: [number, number], zoom: number, bounds: L.LatLngBounds) => void;
  onMouseCoords?: (coords: { lat: number; lng: number; zoom: number } | null) => void;
  onMapReady?: (map: L.Map | null) => void;
}

export function MapCanvas({
  role = 'primary',
  center,
  zoom,
  basemapId,
  activeLayerIds,
  interactive = true,
  showZoomControl = true,
  showLeafletScale = true,
  showAttribution = true,
  flyToRequest = null,
  className,
  onViewChange,
  onMouseCoords,
  onMapReady,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(zoom);
  const baseLayerRef = useRef<L.Layer | null>(null);
  const identifyAnchorRef = useRef<HTMLAnchorElement | null>(null);

  const customLayers = useGisStore((s) => s.customLayers);
  const layerOpacities = useGisStore((s) => s.layerOpacities);
  const labelMinZoom = useGisStore((s) => s.labelMinZoom);
  const identifyEnabled = useGisStore((s) => s.identifyEnabled);
  const setIdentifyEnabled = useGisStore((s) => s.setIdentifyEnabled);
  const showToast = useGisStore((s) => s.showToast);

  const allGroups = useMemo(() => buildMergedGroups(customLayers), [customLayers]);

  const initialCenterRef = useRef(center);
  const initialZoomRef = useRef(zoom);
  const onViewChangeRef = useRef(onViewChange);
  onViewChangeRef.current = onViewChange;
  const onMouseCoordsRef = useRef(onMouseCoords);
  onMouseCoordsRef.current = onMouseCoords;
  const onMapReadyRef = useRef(onMapReady);
  onMapReadyRef.current = onMapReady;

  // Inicialización del mapa Leaflet
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: showZoomControl,
      attributionControl: showAttribution,
      preferCanvas: true,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      touchZoom: interactive,
      zoomSnap: 0.5,
    }).setView(initialCenterRef.current, initialZoomRef.current);

    if (showZoomControl && role === 'primary') {
      // 1. Control de información / consulta (i) debajo de +/-
      const IdentifyControl = L.Control.extend({
        options: { position: 'topleft' as L.ControlPosition },
        onAdd() {
          const container = L.DomUtil.create(
            'div',
            'leaflet-bar leaflet-control leaflet-ctrl-custom no-print'
          );
          const a = L.DomUtil.create('a', 'leaflet-identify-link', container) as HTMLAnchorElement;
          a.href = '#';
          a.setAttribute('role', 'button');
          a.title = 'Consultar capas de imagen al hacer clic';
          a.setAttribute('aria-label', 'Consultar capas de imagen al hacer clic');
          a.textContent = 'i';
          if (useGisStore.getState().identifyEnabled) {
            a.classList.add('active');
          }
          identifyAnchorRef.current = a;

          L.DomEvent.disableClickPropagation(container);
          L.DomEvent.disableScrollPropagation(container);
          L.DomEvent.on(a, 'click', (e) => {
            L.DomEvent.preventDefault(e);
            const next = !useGisStore.getState().identifyEnabled;
            useGisStore.getState().setIdentifyEnabled(next);
            useGisStore
              .getState()
              .showToast(
                next
                  ? 'Consulta de capas de imagen activada'
                  : 'Consulta de capas de imagen desactivada'
              );
          });
          return container;
        },
      });
      map.addControl(new IdentifyControl());

      // 2. Botón Inicio / Casita (Centrar en Arauco) justo debajo del control (i)
      const HomeControl = L.Control.extend({
        options: { position: 'topleft' as L.ControlPosition },
        onAdd() {
          const container = L.DomUtil.create(
            'div',
            'leaflet-bar leaflet-control leaflet-ctrl-custom no-print'
          );
          const a = L.DomUtil.create('a', 'leaflet-home-link', container) as HTMLAnchorElement;
          a.href = '#';
          a.setAttribute('role', 'button');
          a.title = 'Volver a la vista inicial de Arauco';
          a.setAttribute('aria-label', 'Volver a la vista inicial de Arauco');
          a.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#17313B" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>`;

          L.DomEvent.disableClickPropagation(container);
          L.DomEvent.disableScrollPropagation(container);
          L.DomEvent.on(a, 'click', (e) => {
            L.DomEvent.preventDefault(e);
            map.setView(HOME.center, HOME.zoom, { animate: true });
          });
          return container;
        },
      });
      map.addControl(new HomeControl());
    }

    if (showLeafletScale) {
      L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
    }

    const emitView = () => {
      const c = map.getCenter();
      const z = map.getZoom();
      setCurrentZoom(z);
      onViewChangeRef.current?.([c.lat, c.lng], z, map.getBounds());
    };

    map.on('moveend', emitView);
    map.on('zoomend', emitView);
    map.on('mousemove', (ev: L.LeafletMouseEvent) => {
      onMouseCoordsRef.current?.({
        lat: ev.latlng.lat,
        lng: ev.latlng.lng,
        zoom: map.getZoom(),
      });
    });

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(containerRef.current);

    setMapInstance(map);
    onMapReadyRef.current?.(map);
    setTimeout(emitView, 50);

    return () => {
      ro.disconnect();
      identifyAnchorRef.current = null;
      onMapReadyRef.current?.(null);
      map.remove();
      setMapInstance(null);
    };
  }, [interactive, showZoomControl, showLeafletScale, showAttribution, role, setIdentifyEnabled]);

  // Sincronizar estado activo visual del botón (i)
  useEffect(() => {
    if (!identifyAnchorRef.current) return;
    identifyAnchorRef.current.classList.toggle('active', identifyEnabled);
    identifyAnchorRef.current.setAttribute('aria-pressed', String(identifyEnabled));
  }, [identifyEnabled]);

  // Sincronizar vista cuando no es interactivo o cuando cambian props controladas en un inset
  useEffect(() => {
    if (!mapInstance) return;
    if (role === 'inset') {
      const cur = mapInstance.getCenter();
      const dist = Math.abs(cur.lat - center[0]) + Math.abs(cur.lng - center[1]);
      if (dist > 0.0005 || mapInstance.getZoom() !== zoom) {
        mapInstance.setView(center, zoom, { animate: false });
      }
      setCurrentZoom(mapInstance.getZoom());
    }
  }, [mapInstance, role, center, zoom]);

  // Ejecutar peticiones de navegación (Ir a Arauco, Zoom a capa, Zoom a fila, Plantilla)
  const lastFlySeqRef = useRef<number>(0);
  useEffect(() => {
    if (!mapInstance || !flyToRequest) return;
    if (flyToRequest.seq === lastFlySeqRef.current) return;
    lastFlySeqRef.current = flyToRequest.seq;

    if (flyToRequest.bounds) {
      mapInstance.fitBounds(flyToRequest.bounds, {
        padding: [24, 24],
        maxZoom: flyToRequest.maxZoom ?? 16,
      });
    } else if (flyToRequest.center) {
      mapInstance.setView(flyToRequest.center, flyToRequest.zoom ?? mapInstance.getZoom());
    }
  }, [mapInstance, flyToRequest]);

  // Sincronizar mapa base con crossOrigin: 'anonymous' para exportación limpia a canvas
  useEffect(() => {
    if (!mapInstance) return;
    if (baseLayerRef.current) {
      mapInstance.removeLayer(baseLayerRef.current);
      baseLayerRef.current = null;
    }

    const bm = BASEMAPS.find((b) => b.id === basemapId) ?? BASEMAPS[0];
    if (!bm || bm.isBlank) return;

    const tileOpts: L.TileLayerOptions = {
      maxZoom: bm.maxZoom ?? 19,
      attribution: bm.attribution,
      crossOrigin: bm.crossOrigin ?? 'anonymous',
    };
    if (bm.subdomains) {
      tileOpts.subdomains = bm.subdomains;
    }

    const tl = L.tileLayer(bm.url, tileOpts);
    let errCount = 0;
    tl.on('tileerror', () => {
      errCount += 1;
      if (errCount === 4 && role === 'primary' && bm.id === 'osm') {
        showToast(
          'OpenStreetMap rechazó algunas teselas. Puedes cambiar a OSM Humanitario u OpenTopoMap en Mapa base.',
          7000
        );
      }
    });

    tl.addTo(mapInstance);
    tl.bringToBack();
    baseLayerRef.current = tl;
  }, [mapInstance, basemapId, role, showToast]);

  // Motor unificado de capas temáticas (ArcGIS Feature/Dynamic, WMS, WFS, Overpass OSM y GeoJSON local)
  useLayerEngine(mapInstance, {
    isPrimary: role === 'primary',
    allGroups,
    activeLayerIds,
    layerOpacities,
  });

  const hideLabelsByZoom = currentZoom < labelMinZoom;

  return (
    <>
      <div
        ref={containerRef}
        className={`${styles.mapContainer} ${hideLabelsByZoom ? 'hide-fixed-labels' : ''} ${
          className ?? ''
        }`}
        aria-label={
          role === 'primary'
            ? 'Mapa principal de la comuna de Arauco'
            : 'Mapa de ubicación secundaria'
        }
      />
      <ClimateLayer map={mapInstance} compact={role === 'inset'} />
    </>
  );
}
