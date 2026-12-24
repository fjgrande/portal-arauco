import { useEffect, useMemo, useState } from 'react';
import {
  CLIMATE_STATIONS,
  getClimateVariableDef,
  wmoWeatherEmoji,
} from '../../config/climateStations';
import { getForecastVariableValue, useClimateData } from '../../hooks/useClimateData';
import { useGisStore } from '../../store/useGisStore';
import styles from './Climate.module.css';

function formatDayLabel(isoDate: string, idx: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  const shortDay = dt.toLocaleDateString('es-CL', { weekday: 'short' }).replace('.', '');
  const dayNum = dt.getDate();
  if (idx === 0) return `Hoy · ${dayNum}`;
  return `${shortDay} ${dayNum}`;
}

export function ClimateDaySlider() {
  const climateActive = useGisStore((s) => s.climateActive);
  const climateVariable = useGisStore((s) => s.climateVariable);
  const climateDayIndex = useGisStore((s) => s.climateDayIndex);
  const setClimateDayIndex = useGisStore((s) => s.setClimateDayIndex);
  const attributeTableOpen = useGisStore((s) => s.attributeTableOpen);

  const [playing, setPlaying] = useState(false);
  const { dataset } = useClimateData();

  const days = dataset?.days ?? [];
  const varDef = getClimateVariableDef(climateVariable);

  useEffect(() => {
    if (!climateActive) {
      setPlaying(false);
    }
  }, [climateActive]);

  useEffect(() => {
    if (!playing || days.length === 0) return;
    const timer = setInterval(() => {
      setClimateDayIndex((useGisStore.getState().climateDayIndex + 1) % days.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [playing, days.length, setClimateDayIndex]);

  const daySummaries = useMemo(() => {
    if (!dataset) return [];
    return dataset.days.map((isoDate, dayIdx) => {
      const vals: number[] = [];
      CLIMATE_STATIONS.forEach((st) => {
        const fc = dataset.byStation[st.id]?.[dayIdx];
        if (fc) vals.push(getForecastVariableValue(fc, climateVariable));
      });
      const minV = vals.length ? Math.min(...vals) : 0;
      const maxV = vals.length ? Math.max(...vals) : 0;
      const araucoFc = dataset.byStation['arauco']?.[dayIdx];
      const emoji = wmoWeatherEmoji(araucoFc?.weatherCode);

      let rangeStr = '';
      if (climateVariable === 'precip') {
        rangeStr = maxV < 0.1 ? '0 mm' : `${maxV.toFixed(1)} mm`;
      } else if (climateVariable === 'wind') {
        rangeStr = `${Math.round(minV)}–${Math.round(maxV)} km/h`;
      } else if (climateVariable === 'tmax' || climateVariable === 'tmin') {
        rangeStr = `${Math.round(minV)}°–${Math.round(maxV)}°`;
      } else {
        rangeStr = `${minV.toFixed(varDef.decimals)}–${maxV.toFixed(varDef.decimals)}`;
      }

      return {
        isoDate,
        label: formatDayLabel(isoDate, dayIdx),
        emoji,
        rangeStr,
      };
    });
  }, [dataset, climateVariable, varDef.decimals]);

  if (!climateActive || attributeTableOpen || daySummaries.length === 0) {
    return null;
  }

  return (
    <div className={`${styles.daySlider} no-print`} role="tablist" aria-label="Pronóstico por día">
      <button
        type="button"
        className={styles.playBtn}
        onClick={() => setPlaying((p) => !p)}
        title={playing ? 'Pausar secuencia de días' : 'Animar pronóstico de 6 días'}
      >
        {playing ? '⏸' : '▶'}
      </button>

      {daySummaries.map((item, idx) => {
        const active = climateDayIndex === idx;
        return (
          <button
            key={item.isoDate}
            type="button"
            role="tab"
            aria-selected={active}
            className={`${styles.dayCard} ${active ? styles.dayCardActive : ''}`}
            onClick={() => {
              setPlaying(false);
              setClimateDayIndex(idx);
            }}
          >
            <span className={styles.dayLabel}>{item.label}</span>
            <span className={styles.dayEmoji} aria-hidden="true">
              {item.emoji}
            </span>
            <span className={styles.dayRange}>{item.rangeStr}</span>
          </button>
        );
      })}
    </div>
  );
}
