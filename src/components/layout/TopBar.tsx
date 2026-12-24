import { useGisStore } from '../../store/useGisStore';
import styles from './Layout.module.css';

export function TopBar() {
  const mode = useGisStore((s) => s.mode);
  const setMode = useGisStore((s) => s.setMode);
  const mobileMenuOpen = useGisStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useGisStore((s) => s.setMobileMenuOpen);
  const activeCount = useGisStore((s) => s.activeLayerIds.length);
  const attributeTableOpen = useGisStore((s) => s.attributeTableOpen);
  const openAttributeTable = useGisStore((s) => s.openAttributeTable);
  const closeAttributeTable = useGisStore((s) => s.closeAttributeTable);
  const flyToHome = useGisStore((s) => s.flyToHome);

  return (
    <header className={`${styles.top} no-print`}>
      {mode === 'explore' && (
        <button
          type="button"
          className={`${styles.ghostBtn} ${styles.menuBtn}`}
          aria-label="Mostrar panel de capas"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          ☰ Capas
        </button>
      )}

      <div className={styles.brand}>
        <h1>Geoportal Turístico de Arauco</h1>
        <p>Visor Web GIS y Compositor Cartográfico · Región del Biobío, Chile</p>
      </div>

      <div className={styles.modeSwitch} role="tablist" aria-label="Espacio de trabajo">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'explore'}
          title="Explorar capas, consultar entidades y analizar datos en el visor"
          className={`${styles.modeBtn} ${mode === 'explore' ? styles.modeBtnActive : ''}`}
          onClick={() => setMode('explore')}
        >
          Área de trabajo
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'print'}
          title="Diseñar y exportar la lámina cartográfica lista para imprimir (PNG / PDF)"
          className={`${styles.modeBtn} ${mode === 'print' ? styles.modeBtnActive : ''}`}
          onClick={() => setMode('print')}
        >
          Preparar impresión
        </button>
      </div>

      <div className={styles.spacer} />

      <span className={styles.pill}>
        {activeCount} {activeCount === 1 ? 'capa activa' : 'capas activas'}
      </span>

      {mode === 'explore' && (
        <button
          type="button"
          className={styles.ghostBtn}
          onClick={() => (attributeTableOpen ? closeAttributeTable() : openAttributeTable())}
        >
          Tabla de atributos
        </button>
      )}

      <button type="button" className={styles.topBtn} onClick={flyToHome}>
        Ir a Arauco
      </button>
    </header>
  );
}
