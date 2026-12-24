import { BASEMAPS } from '../../config/basemaps';
import { useGisStore } from '../../store/useGisStore';
import styles from './Map.module.css';

export function BasemapSwitcher() {
  const basemapId = useGisStore((s) => s.basemapId);
  const setBasemapId = useGisStore((s) => s.setBasemapId);

  return (
    <div className={`${styles.bmCard} no-print`} role="radiogroup" aria-label="Mapa base">
      <strong className={styles.bmTitle}>Mapa base</strong>
      {BASEMAPS.map((bm) => (
        <label key={bm.id} className={styles.bmOption}>
          <input
            type="radio"
            name="basemap-choice"
            value={bm.id}
            checked={basemapId === bm.id}
            onChange={() => setBasemapId(bm.id)}
          />
          <span>{bm.name}</span>
        </label>
      ))}
    </div>
  );
}
