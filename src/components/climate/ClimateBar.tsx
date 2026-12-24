import { useState } from 'react';
import { CLIMATE_VARIABLES } from '../../config/climateStations';
import { clearClimateCache, useClimateData } from '../../hooks/useClimateData';
import { useGisStore } from '../../store/useGisStore';
import styles from './Climate.module.css';

export function ClimateBar() {
  const [minimized, setMinimized] = useState(false);

  const climateActive = useGisStore((s) => s.climateActive);
  const climateVariable = useGisStore((s) => s.climateVariable);
  const climateShowGrid = useGisStore((s) => s.climateShowGrid);
  const climateShowLabels = useGisStore((s) => s.climateShowLabels);
  const firmsActive = useGisStore((s) => s.activeLayerIds.includes('nasa_firms'));

  const setClimateActive = useGisStore((s) => s.setClimateActive);
  const setClimateVariable = useGisStore((s) => s.setClimateVariable);
  const setClimateShowGrid = useGisStore((s) => s.setClimateShowGrid);
  const setClimateShowLabels = useGisStore((s) => s.setClimateShowLabels);
  const triggerClimateRefresh = useGisStore((s) => s.triggerClimateRefresh);
  const toggleLayer = useGisStore((s) => s.toggleLayer);
  const showToast = useGisStore((s) => s.showToast);

  const { loading } = useClimateData();

  const handleRefresh = () => {
    clearClimateCache();
    if (!climateActive) setClimateActive(true);
    triggerClimateRefresh();
    showToast('Actualizando pronóstico meteorológico Open-Meteo…');
  };

  return (
    <aside className={`${styles.climateBar} no-print`} aria-label="Variables meteorológicas">
      <div className={styles.barHeader}>
        <button
          type="button"
          className={styles.barToggleMain}
          onClick={() => setClimateActive(!climateActive)}
          title="Activar o desactivar capa meteorológica"
        >
          <span>🌤️ Clima / Pronóstico</span>
          <span className={`${styles.statusPill} ${climateActive ? styles.statusPillOn : ''}`}>
            {loading ? '…' : climateActive ? 'ON' : 'OFF'}
          </span>
        </button>

        {climateActive && (
          <button
            type="button"
            className={styles.iconBtn}
            title="Actualizar datos Open-Meteo"
            onClick={handleRefresh}
          >
            ↻
          </button>
        )}

        <button
          type="button"
          className={styles.iconBtn}
          title={minimized ? 'Expandir panel climático' : 'Minimizar panel climático'}
          onClick={() => setMinimized((m) => !m)}
        >
          {minimized ? '▾' : '▴'}
        </button>
      </div>

      {!minimized && (
        <>
          <div className={styles.varList} role="radiogroup" aria-label="Variable meteorológica">
            {CLIMATE_VARIABLES.map((v) => {
              const isSelected = climateActive && climateVariable === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${styles.varBtn} ${isSelected ? styles.varBtnActive : ''}`}
                  onClick={() => {
                    if (isSelected) {
                      setClimateActive(false);
                    } else {
                      setClimateVariable(v.id);
                    }
                  }}
                >
                  <span aria-hidden="true">{v.icon}</span>
                  <span>{v.shortName}</span>
                  <span className={styles.varUnit}>{v.unit}</span>
                </button>
              );
            })}
          </div>

          <div className={styles.barOptions}>
            {climateActive && (
              <>
                <label className={styles.optCheck}>
                  <input
                    type="checkbox"
                    checked={climateShowGrid}
                    onChange={(e) => setClimateShowGrid(e.target.checked)}
                  />
                  <span>Superficie de color (IDW)</span>
                </label>

                <label className={styles.optCheck}>
                  <input
                    type="checkbox"
                    checked={climateShowLabels}
                    onChange={(e) => setClimateShowLabels(e.target.checked)}
                  />
                  <span>Valores por localidad</span>
                </label>
              </>
            )}

            <button
              type="button"
              className={`${styles.firmsBtn} ${firmsActive ? styles.firmsBtnActive : ''}`}
              onClick={() => toggleLayer('nasa_firms')}
              title="Activar/desactivar anomalías térmicas satelitales NASA LANCE FIRMS"
            >
              <span>🔥</span>
              <span>{firmsActive ? 'Focos NASA FIRMS: ON' : 'Focos NASA FIRMS'}</span>
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
