import { useCallback, useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import { useGisStore } from '../../../store/useGisStore';
import { MapCanvas } from '../../map/MapCanvas';
import styles from '../Print.module.css';

export interface InsetMapWidgetProps {
  title: string;
  center: [number, number];
  zoom: number;
  position: { x: number; y: number };
  size: { width: number; height: number };
  sheetScale: number;
  boundsContainerRef: React.RefObject<HTMLDivElement>;
  mainMapBounds: L.LatLngBounds | null;
  mainMapZoom: number;
}

export function InsetMapWidget({
  title,
  center,
  zoom,
  position,
  size,
  sheetScale,
  boundsContainerRef,
  mainMapBounds,
  mainMapZoom,
}: InsetMapWidgetProps) {
  // Sincronización automática con el mapa principal (mismo mapa base y mismas capas activas)
  const basemapId = useGisStore((s) => s.basemapId);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const updatePrintConfig = useGisStore((s) => s.updatePrintConfig);

  const [insetMap, setInsetMap] = useState<L.Map | null>(null);
  const extentBoxRef = useRef<L.Rectangle | null>(null);

  // Recuadro rojo de ubicación cuando el inset muestra contexto regional más amplio
  useEffect(() => {
    if (!insetMap) return;
    if (extentBoxRef.current) {
      insetMap.removeLayer(extentBoxRef.current);
      extentBoxRef.current = null;
    }

    if (mainMapBounds && mainMapBounds.isValid() && zoom <= mainMapZoom - 2) {
      extentBoxRef.current = L.rectangle(mainMapBounds, {
        color: '#C8553D',
        weight: 2,
        fillColor: '#C8553D',
        fillOpacity: 0.12,
        interactive: false,
      }).addTo(insetMap);
    }
  }, [insetMap, mainMapBounds, zoom, mainMapZoom]);

  // Permitir desplazar el encuadre interno del mapa secundario de forma interactiva
  const handleInsetViewChange = useCallback(
    (nextCenter: [number, number], nextZoom: number) => {
      const latDiff = Math.abs(nextCenter[0] - center[0]);
      const lngDiff = Math.abs(nextCenter[1] - center[1]);
      if (latDiff > 0.0003 || lngDiff > 0.0003 || nextZoom !== zoom) {
        updatePrintConfig({
          insetCenter: nextCenter,
          insetZoom: nextZoom,
        });
      }
    },
    [center, zoom, updatePrintConfig]
  );

  // Drag del recuadro desde la barra superior
  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = position.x;
    const startY = position.y;
    const scale = sheetScale || 1;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / scale;
      const dy = (ev.clientY - startClientY) / scale;
      const frame = boundsContainerRef.current;
      const maxW = frame ? frame.clientWidth : 1200;
      const maxH = frame ? frame.clientHeight : 900;

      const clampedX = Math.max(0, Math.min(Math.max(0, maxW - size.width), Math.round(startX + dx)));
      const clampedY = Math.max(0, Math.min(Math.max(0, maxH - size.height), Math.round(startY + dy)));
      updatePrintConfig({ insetPosition: { x: clampedX, y: clampedY } });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Redimensionar (Resize) desde el tirador inferior derecho
  const handleResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startW = size.width;
    const startH = size.height;
    const scale = sheetScale || 1;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / scale;
      const dy = (ev.clientY - startClientY) / scale;
      const frame = boundsContainerRef.current;
      const maxW = frame ? frame.clientWidth - position.x : 600;
      const maxH = frame ? frame.clientHeight - position.y : 500;

      const nextW = Math.max(150, Math.min(Math.max(150, maxW), Math.round(startW + dx)));
      const nextH = Math.max(115, Math.min(Math.max(115, maxH), Math.round(startH + dy)));
      updatePrintConfig({ insetSize: { width: nextW, height: nextH } });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      className={styles.insetWidget}
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
      }}
      aria-label={title}
      onMouseDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        className={styles.insetHeader}
        onPointerDown={handleDragStart}
        title="Arrastra esta barra para mover el recuadro en la lámina"
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {title || 'Mapa de detalle'}
        </span>
        <span className={`${styles.insetGripHint} no-print`} data-html2canvas-ignore="true">
          ⠿
        </span>
      </div>

      <div className={styles.insetBody}>
        <MapCanvas
          role="inset"
          center={center}
          zoom={zoom}
          basemapId={basemapId}
          activeLayerIds={activeLayerIds}
          interactive={true}
          showZoomControl={false}
          showLeafletScale={false}
          showAttribution={false}
          onMapReady={setInsetMap}
          onViewChange={handleInsetViewChange}
        />

        <div
          className={`${styles.insetResizeHandle} no-print`}
          data-html2canvas-ignore="true"
          title="Arrastra para redimensionar el recuadro"
          onPointerDown={handleResizeStart}
        />
      </div>
    </div>
  );
}
