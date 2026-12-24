import styles from '../Print.module.css';

export interface ScaleBarWidgetProps {
  latitude: number;
  zoom: number;
}

const NICE_STEPS_METERS = [
  50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 15000, 20000, 25000, 50000,
];

export function ScaleBarWidget({ latitude, zoom }: ScaleBarWidgetProps) {
  // Resolución en metros por píxel CSS en Web Mercator a la latitud actual
  const metersPerPx =
    (156543.03392 * Math.cos((latitude * Math.PI) / 180)) / Math.pow(2, zoom);

  // 1 píxel CSS equivale a 25.4 / 96 mm = 0.264583 mm en la hoja a escala 1:1
  const metersPerMm = metersPerPx / (96 / 25.4);
  const approxScaleDenom = Math.round((metersPerMm * 1000) / 100) * 100;

  // Buscamos un ancho total cercano a 110–160 px dividido en 2 segmentos iguales
  const targetMeters = metersPerPx * 130;
  let totalMeters = NICE_STEPS_METERS[0];
  for (const s of NICE_STEPS_METERS) {
    if (s <= targetMeters * 1.25) {
      totalMeters = s;
    }
  }

  const barWidthPx = Math.max(64, Math.round(totalMeters / metersPerPx));
  const halfMeters = totalMeters / 2;
  const useKm = totalMeters >= 1000;

  const fmt = (m: number) => (useKm ? `${Number((m / 1000).toFixed(2))}` : `${Math.round(m)}`);
  const unit = useKm ? 'km' : 'm';

  return (
    <div className={styles.scaleWidget} aria-label="Barra de escala gráfica">
      <div className={styles.scaleRatio}>
        Escala aprox. 1 : {approxScaleDenom.toLocaleString('es-CL')}
      </div>
      <div className={styles.scaleBarTrack} style={{ width: barWidthPx }}>
        <div style={{ flex: 1, background: '#17313B' }} />
        <div style={{ flex: 1, background: '#FFFFFF', borderLeft: '1px solid #17313B' }} />
      </div>
      <div className={styles.scaleLabels} style={{ width: barWidthPx }}>
        <span>0</span>
        <span>{fmt(halfMeters)}</span>
        <span>
          {fmt(totalMeters)} {unit}
        </span>
      </div>
    </div>
  );
}
