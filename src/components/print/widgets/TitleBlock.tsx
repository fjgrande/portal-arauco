import type { PaperOrientation } from '../../../types/gis';
import styles from '../Print.module.css';

export interface TitleBlockProps {
  title: string;
  subtitle: string;
  logoLeftUrls: string[];
  logoRightUrls: string[];
  orientation?: PaperOrientation;
}

export function TitleBlock({
  title,
  subtitle,
  logoLeftUrls,
  logoRightUrls,
  orientation = 'landscape',
}: TitleBlockProps) {
  return (
    <header
      className={`${styles.titleBlock} ${
        orientation === 'portrait' ? styles.titleBlockPortrait : ''
      }`}
    >
      <div className={styles.logoGroupLeft}>
        {logoLeftUrls.map((src, idx) => (
          <img
            key={`left_${idx}`}
            src={src}
            alt={`Logo institucional izquierdo ${idx + 1}`}
            className={styles.logoSlot}
          />
        ))}
      </div>

      <div className={styles.titleTexts}>
        <h2>{title || 'Mapa Temático Comunal'}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div className={styles.logoGroupRight}>
        {logoRightUrls.map((src, idx) => (
          <img
            key={`right_${idx}`}
            src={src}
            alt={`Logo institucional derecho ${idx + 1}`}
            className={styles.logoSlot}
          />
        ))}
      </div>
    </header>
  );
}
