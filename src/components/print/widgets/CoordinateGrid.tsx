import * as L from 'leaflet';
import styles from '../Print.module.css';

export interface CoordinateGridProps {
  bounds: L.LatLngBounds | null;
}

function chooseStepDegrees(span: number): number {
  const candidates = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1];
  for (const step of candidates) {
    if (span / step <= 5) return step;
  }
  return 1;
}

function formatDms(deg: number, isLat: boolean): string {
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const minFloat = (abs - d) * 60;
  const m = Math.floor(minFloat);
  const s = Math.round((minFloat - m) * 60);
  const hemi = isLat ? (deg < 0 ? 'S' : 'N') : deg < 0 ? 'O' : 'E';
  if (s === 0 || s === 60) {
    const adjM = s === 60 ? m + 1 : m;
    return `${d}°${String(adjM).padStart(2, '0')}'${hemi}`;
  }
  return `${d}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"${hemi}`;
}

export function CoordinateGrid({ bounds }: CoordinateGridProps) {
  if (!bounds || !bounds.isValid()) return null;

  const west = bounds.getWest();
  const east = bounds.getEast();
  const south = bounds.getSouth();
  const north = bounds.getNorth();

  const lonSpan = east - west;
  const latSpan = north - south;
  if (lonSpan <= 0 || latSpan <= 0) return null;

  const lonStep = chooseStepDegrees(lonSpan);
  const latStep = chooseStepDegrees(latSpan);

  const lonTicks: Array<{ lon: number; pct: number }> = [];
  const firstLon = Math.ceil(west / lonStep) * lonStep;
  for (let lon = firstLon; lon < east; lon += lonStep) {
    const pct = ((lon - west) / lonSpan) * 100;
    if (pct > 6 && pct < 94) {
      lonTicks.push({ lon, pct });
    }
  }

  const latTicks: Array<{ lat: number; pctFromTop: number }> = [];
  const firstLat = Math.ceil(south / latStep) * latStep;
  for (let lat = firstLat; lat < north; lat += latStep) {
    // En Mercator para extensiones comunales, la interpolación lineal sobre el marco es muy precisa
    const pctFromTop = ((north - lat) / latSpan) * 100;
    if (pctFromTop > 8 && pctFromTop < 92) {
      latTicks.push({ lat, pctFromTop });
    }
  }

  return (
    <div className={styles.gridOverlay} aria-hidden="true">
      {lonTicks.map(({ lon, pct }) => {
        const label = formatDms(lon, false);
        const leftCalc = `calc(22px + (100% - 44px) * ${pct / 100})`;
        return (
          <div key={`lon_${lon.toFixed(4)}`}>
            <div className={styles.gridLineV} style={{ left: leftCalc }} />
            <span className={styles.gridLabelTop} style={{ left: leftCalc }}>
              {label}
            </span>
            <span className={styles.gridLabelBottom} style={{ left: leftCalc }}>
              {label}
            </span>
          </div>
        );
      })}

      {latTicks.map(({ lat, pctFromTop }) => {
        const label = formatDms(lat, true);
        const topCalc = `calc(18px + (100% - 36px) * ${pctFromTop / 100})`;
        return (
          <div key={`lat_${lat.toFixed(4)}`}>
            <div className={styles.gridLineH} style={{ top: topCalc }} />
            <span className={styles.gridLabelLeft} style={{ top: topCalc }}>
              {label}
            </span>
            <span className={styles.gridLabelRight} style={{ top: topCalc }}>
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
