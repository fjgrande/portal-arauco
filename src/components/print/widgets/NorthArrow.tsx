import styles from '../Print.module.css';

export interface NorthArrowProps {
  size?: number;
}

export function NorthArrow({ size = 34 }: NorthArrowProps) {
  return (
    <div className={styles.northArrow} aria-label="Flecha de Norte">
      <span
        style={{
          font: '700 0.75rem/1 var(--cond)',
          color: '#17313B',
          marginBottom: 2,
          letterSpacing: '0.04em',
        }}
      >
        N
      </span>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <polygon points="20,3 31,34 20,27" fill="#17313B" stroke="#17313B" strokeWidth="1" />
        <polygon points="20,3 9,34 20,27" fill="#FFFFFF" stroke="#17313B" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
