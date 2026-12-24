import { useCallback, useRef, useState } from 'react';
import * as L from 'leaflet';
import { ClimateBar } from './components/climate/ClimateBar';
import { ClimateDaySlider } from './components/climate/ClimateDaySlider';
import { ClimateLegend } from './components/climate/ClimateLegend';
import { AddCustomLayerModal } from './components/layers/AddCustomLayerModal';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import layoutStyles from './components/layout/Layout.module.css';
import { AttributeTable } from './components/map/AttributeTable';
import { BasemapSwitcher } from './components/map/BasemapSwitcher';
import { CoordsBar } from './components/map/CoordsBar';
import { MapCanvas } from './components/map/MapCanvas';
import mapStyles from './components/map/Map.module.css';
import { PrintLayoutView } from './components/print/PrintLayoutView';
import { usePrintExport } from './hooks/usePrintExport';
import { useGisStore } from './store/useGisStore';

export default function App() {
  const sheetRef = useRef<HTMLDivElement>(null);
  const exportActions = usePrintExport(sheetRef);
  const mode = useGisStore((s) => s.mode);
  const basemapId = useGisStore((s) => s.basemapId);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const mapCenter = useGisStore((s) => s.mapCenter);
  const mapZoom = useGisStore((s) => s.mapZoom);
  const setMapView = useGisStore((s) => s.setMapView);
  const flyToRequest = useGisStore((s) => s.flyToRequest);
  const toastMessage = useGisStore((s) => s.toastMessage);

  const [mouseCoords, setMouseCoords] = useState<{ lat: number; lng: number; zoom: number } | null>(
    null
  );
  const [currentBounds, setCurrentBounds] = useState<L.LatLngBounds | null>(null);

  const handleViewChange = useCallback(
    (center: [number, number], zoom: number, bounds: L.LatLngBounds) => {
      setMapView(center, zoom);
      setCurrentBounds(bounds);
    },
    [setMapView]
  );

  return (
    <div className={layoutStyles.appShell}>
      <TopBar />

      {mode === 'explore' ? (
        <div className={layoutStyles.exploreBody}>
          <Sidebar />

          <main className={mapStyles.mapMain}>
            <MapCanvas
              role="primary"
              center={mapCenter}
              zoom={mapZoom}
              basemapId={basemapId}
              activeLayerIds={activeLayerIds}
              flyToRequest={flyToRequest}
              onViewChange={handleViewChange}
              onMouseCoords={setMouseCoords}
            />

            <BasemapSwitcher />
            <ClimateBar />
            <ClimateLegend variant="floating" />
            <ClimateDaySlider />
            <CoordsBar coords={mouseCoords} />
            <AttributeTable currentBounds={currentBounds} />
          </main>
        </div>
      ) : (
        <PrintLayoutView sheetRef={sheetRef} exportActions={exportActions} />
      )}

      <AddCustomLayerModal />

      {toastMessage && (
        <div className={`${layoutStyles.toast} no-print`} role="status">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
