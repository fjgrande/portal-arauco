import styles from './Map.module.css';

interface CoordsBarProps {
  coords: { lat: number; lng: number; zoom: number } | null;
}

export function CoordsBar({ coords }: CoordsBarProps) {
  return (
    <div className={`${styles.coordsBar} no-print`}>
      {coords
        ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}  ·  zoom ${coords.zoom}`
        : '—'}
    </div>
  );
}
