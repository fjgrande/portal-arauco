import { useCallback, useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import { useGisStore } from '../../store/useGisStore';
import { getSheetMetrics } from '../../utils/paperSizes';
import { ClimateLegend } from '../climate/ClimateLegend';
import { MapCanvas } from '../map/MapCanvas';
import styles from './Print.module.css';
import { PrintSidebar, type PrintExportActions } from './PrintSidebar';
import { CoordinateGrid } from './widgets/CoordinateGrid';
import { InsetMapWidget } from './widgets/InsetMapWidget';
import { LegendWidget } from './widgets/LegendWidget';
import { MetadataFooter } from './widgets/MetadataFooter';
import { NorthArrow } from './widgets/NorthArrow';
import { ScaleBarWidget } from './widgets/ScaleBarWidget';
import { TitleBlock } from './widgets/TitleBlock';

export interface PrintLayoutViewProps {
  sheetRef: React.RefObject<HTMLDivElement>;
  exportActions?: PrintExportActions;
}

export function PrintLayoutView({ sheetRef, exportActions }: PrintLayoutViewProps) {
  const printConfig = useGisStore((s) => s.printConfig);
  const basemapId = useGisStore((s) => s.basemapId);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const mapCenter = useGisStore((s) => s.mapCenter);
  const mapZoom = useGisStore((s) => s.mapZoom);
  const setMapView = useGisStore((s) => s.setMapView);
  const flyToRequest = useGisStore((s) => s.flyToRequest);

  const viewportRef = useRef<HTMLDivElement>(null);
  const mapFrameRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(0.85);
  const [manualScale, setManualScale] = useState<number | null>(null);
  const [sheetMapBounds, setSheetMapBounds] = useState<L.LatLngBounds | null>(null);

  const metrics = getSheetMetrics(printConfig.paperSize, printConfig.orientation);
  const effectiveScale = manualScale ?? fitScale;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const compute = () => {
      const availW = el.clientWidth - 48;
      const availH = el.clientHeight - 84;
      if (availW <= 0 || availH <= 0) return;
      const next = Math.min(1, availW / metrics.widthPx, availH / metrics.heightPx);
      setFitScale(Math.max(0.32, Number(next.toFixed(3))));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [metrics.widthPx, metrics.heightPx]);

  const handleSheetMapViewChange = useCallback(
    (center: [number, number], zoom: number, bounds: L.LatLngBounds) => {
      setMapView(center, zoom);
      setSheetMapBounds(bounds);
    },
    [setMapView]
  );

  return (
    <div className={styles.printLayoutRoot}>
      <div ref={viewportRef} className={`${styles.workspaceViewport} print-workspace-scroll`}>
        <div className={`${styles.zoomToolbar} no-print`}>
          <span>
            Vista hoja ({printConfig.paperSize}{' '}
            {printConfig.orientation === 'landscape' ? 'Horizontal' : 'Vertical'}):{' '}
            <strong>{Math.round(effectiveScale * 100)}%</strong>
          </span>
          <button type="button" onClick={() => setManualScale(null)}>
            Ajustar
          </button>
          <button type="button" onClick={() => setManualScale(0.75)}>
            75%
          </button>
          <button type="button" onClick={() => setManualScale(1)}>
            100%
          </button>
          <span style={{ opacity: 0.8 }}>· Arrastra el mapa o el recuadro secundario</span>
        </div>

        <div
          style={{
            width: Math.round(metrics.widthPx * effectiveScale),
            height: Math.round(metrics.heightPx * effectiveScale),
            flexShrink: 0,
          }}
        >
          <div
            className={styles.sheetScaleWrapper}
            style={{
              transform: `scale(${effectiveScale})`,
              width: metrics.widthPx,
              height: metrics.heightPx,
            }}
          >
            <div
              ref={sheetRef}
              className={`${styles.paperSheet} print-sheet-frame`}
              style={{
                width: metrics.widthPx,
                height: metrics.heightPx,
              }}
            >
              <div className={styles.sheetInnerFrame}>
                {printConfig.showTitleBlock && (
                  <TitleBlock
                    title={printConfig.title}
                    subtitle={printConfig.subtitle}
                    logoLeftUrls={printConfig.logoLeftUrls}
                    logoRightUrls={printConfig.logoRightUrls}
                    orientation={printConfig.orientation}
                  />
                )}

                <div
                  className={`${styles.mapAreaOuter} ${
                    printConfig.showCoordinateGrid ? styles.mapAreaWithGrid : ''
                  }`}
                >
                  {printConfig.showCoordinateGrid && <CoordinateGrid bounds={sheetMapBounds} />}

                  <div ref={mapFrameRef} className={styles.mapViewportFrame}>
                    <MapCanvas
                      role="primary"
                      center={mapCenter}
                      zoom={mapZoom}
                      basemapId={basemapId}
                      activeLayerIds={activeLayerIds}
                      interactive={true}
                      showZoomControl={false}
                      showLeafletScale={false}
                      showAttribution={false}
                      flyToRequest={flyToRequest}
                      onViewChange={handleSheetMapViewChange}
                    />

                    {printConfig.showNorthArrow && <NorthArrow />}

                    {printConfig.showScaleBar && (
                      <ScaleBarWidget latitude={mapCenter[0]} zoom={mapZoom} />
                    )}

                    <ClimateLegend variant="print" />

                    {printConfig.showInsetMap && (
                      <InsetMapWidget
                        title={printConfig.insetTitle}
                        center={printConfig.insetCenter}
                        zoom={printConfig.insetZoom}
                        position={printConfig.insetPosition}
                        size={printConfig.insetSize}
                        sheetScale={effectiveScale}
                        boundsContainerRef={mapFrameRef}
                        mainMapBounds={sheetMapBounds}
                        mainMapZoom={mapZoom}
                      />
                    )}

                    {printConfig.showLegend && (
                      <LegendWidget columns={printConfig.legendColumns} />
                    )}
                  </div>
                </div>

                {printConfig.showMetadataFooter && (
                  <MetadataFooter
                    crsLabel={printConfig.crsLabel}
                    author={printConfig.author}
                    date={printConfig.date}
                    customNotes={printConfig.customNotes}
                    paperSize={printConfig.paperSize}
                    orientation={printConfig.orientation}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PrintSidebar exportActions={exportActions} />
    </div>
  );
}
