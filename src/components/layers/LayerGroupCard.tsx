import { useState, type CSSProperties } from 'react';
import { useGisStore } from '../../store/useGisStore';
import type { LayerGroup } from '../../types/gis';
import { LayerItem } from './LayerItem';
import styles from './Layers.module.css';

interface LayerGroupCardProps {
  group: LayerGroup;
}

export function LayerGroupCard({ group }: LayerGroupCardProps) {
  // Todos los grupos inician recogidos (colapsados) por defecto
  const [collapsed, setCollapsed] = useState(true);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);

  const totalCount = group.layers.length;
  const activeInGroup = group.layers.filter((l) => activeLayerIds.includes(l.id)).length;

  return (
    <section
      className={styles.grp}
      style={{ '--group-color': group.color } as CSSProperties}
      id={`g_${group.id}`}
    >
      <h2 className={styles.grpHeader}>
        <button
          type="button"
          className={styles.grpToggle}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((c) => !c)}
        >
          <span className={`${styles.chev} ${collapsed ? styles.chevClosed : ''}`}>▾</span>
          <span>{group.name}</span>
          <span
            className={styles.countBadge}
            style={
              activeInGroup > 0
                ? {
                    background: 'var(--sea)',
                    color: '#ffffff',
                    padding: '2px 7px',
                    borderRadius: 999,
                    fontWeight: 600,
                    fontSize: '0.74rem',
                  }
                : undefined
            }
          >
            {activeInGroup > 0
              ? `${activeInGroup}/${totalCount} ${activeInGroup === 1 ? 'activa' : 'activas'}`
              : `${totalCount} ${totalCount === 1 ? 'capa' : 'capas'}`}
          </span>
        </button>
      </h2>

      {!collapsed && (
        <ul className={styles.layerList}>
          {group.layers.map((def) => (
            <LayerItem key={def.id} def={def} groupColor={group.color} />
          ))}
        </ul>
      )}
    </section>
  );
}
