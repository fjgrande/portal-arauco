import { getClimateVariableDef } from '../../config/climateStations';
import { useClimateData } from '../../hooks/useClimateData';
import { useGisStore } from '../../store/useGisStore';
import styles from './Climate.module.css';

interface ClimateLegendProps {
  variant?: 'floating' | 'print';
}

function formatFullDate(isoDate: string | undefined): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString('es-CL', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function ClimateLegend({ variant = 'floating' }: ClimateLegendProps) {
  const climateActive = useGisStore((s) => s.climateActive);
  const climateVariable = useGisStore((s) => s.climateVariable);
  const climateDayIndex = useGisStore((s) => s.climateDayIndex);
  const attributeTableOpen = useGisStore((s) => s.attributeTableOpen);

  const { dataset } = useClimateData();

  if (!climateActive) return null;
  if (variant === 'floating' && attributeTableOpen) return null;

  const varDef = getClimateVariableDef(climateVariable);
  const stops = varDef.stops;
  const minVal = stops[0].value;
  const maxVal = stops[stops.length - 1].value;

  const gradientStops = stops
    .map((s) => {
      const pct = Math.round(((s.value - minVal) / (maxVal - minVal || 1)) * 100);
      return `${s.hex} ${pct}%`;
    })
    .join(', ');

  const currentIso = dataset?.days?.[climateDayIndex];

  return (
    <div
      className={
        variant === 'print'
          ? styles.climateLegendPrint
          : `${styles.climateLegend} no-print`
      }
      aria-label={`Escala de ${varDef.name}`}
    >
      <div className={styles.legHeader}>
        <span className={styles.legTitle}>
          {varDef.icon} {varDef.name} ({varDef.unit})
        </span>
        {currentIso && <span className={styles.legDate}>{formatFullDate(currentIso)}</span>}
      </div>

      <div
        className={styles.gradientBar}
        style={{ background: `linear-gradient(90deg, ${gradientStops})` }}
      />

      <div className={styles.ticksRow}>
        {stops.map((s) => (
          <span key={s.value}>{s.label ?? s.value}</span>
        ))}
      </div>

      <div className={styles.legMeta}>
        Pronóstico comunal · Fuente: Open-Meteo ({CLIMATE_STATION_COUNT} localidades)
      </div>
    </div>
  );
}

const CLIMATE_STATION_COUNT = 13;
