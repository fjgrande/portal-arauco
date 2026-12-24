import { useEffect, useMemo, useState } from 'react';
import * as L from 'leaflet';
import { buildMergedGroups, useGisStore } from '../../store/useGisStore';
import {
  extractLeafletFeatures,
  subscribePrimaryLayers,
  type VectorSubLayer,
} from '../../utils/featureRegistry';
import { formatAttrValueText, norm, SKIP_ATTR_REGEX } from '../../utils/formatters';
import styles from './Map.module.css';

interface AttributeTableProps {
  currentBounds: L.LatLngBounds | null;
}

export function AttributeTable({ currentBounds }: AttributeTableProps) {
  const isOpen = useGisStore((s) => s.attributeTableOpen);
  const selectedLayerId = useGisStore((s) => s.attributeTableLayerId);
  const setSelectedLayerId = useGisStore((s) => s.setAttributeTableLayerId);
  const closeAttributeTable = useGisStore((s) => s.closeAttributeTable);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const customLayers = useGisStore((s) => s.customLayers);
  const runtimeInfo = useGisStore((s) => s.runtimeInfo);
  const requestFlyTo = useGisStore((s) => s.requestFlyTo);
  const showToast = useGisStore((s) => s.showToast);

  const [filterText, setFilterText] = useState('');
  const [onlyCurrentView, setOnlyCurrentView] = useState(true);
  const [registryTick, setRegistryTick] = useState(0);

  useEffect(() => {
    return subscribePrimaryLayers(() => {
      setRegistryTick((t) => t + 1);
    });
  }, []);

  const allGroups = useMemo(() => buildMergedGroups(customLayers), [customLayers]);

  const vectorLayerOptions = useMemo(() => {
    const opts: Array<{ id: string; name: string }> = [];
    allGroups.forEach((g) => {
      g.layers.forEach((l) => {
        if (!activeLayerIds.includes(l.id)) return;
        const rt = runtimeInfo[l.id];
        const isVec =
          rt?.isVector ??
          (l.kind === 'feature' || l.kind === 'wfs' || l.kind === 'geojson');
        if (isVec) {
          opts.push({ id: l.id, name: l.isCustom ? `${l.name} (personalizada)` : l.name });
        }
      });
    });
    return opts;
  }, [allGroups, activeLayerIds, runtimeInfo]);

  const effectiveLayerId = useMemo(() => {
    if (selectedLayerId && vectorLayerOptions.some((o) => o.id === selectedLayerId)) {
      return selectedLayerId;
    }
    return vectorLayerOptions[0]?.id ?? '';
  }, [selectedLayerId, vectorLayerOptions]);

  const filteredFeatures = useMemo(() => {
    void registryTick;
    if (!effectiveLayerId) return [];
    const raw = extractLeafletFeatures(effectiveLayerId);
    const q = norm(filterText);

    return raw.filter((sub) => {
      if (onlyCurrentView && currentBounds) {
        let subBounds: L.LatLngBounds | null = null;
        if (typeof sub.getBounds === 'function') {
          subBounds = sub.getBounds();
        } else if (typeof sub.getLatLng === 'function') {
          const ll = sub.getLatLng();
          subBounds = L.latLngBounds([ll, ll]);
        }
        if (subBounds && !currentBounds.intersects(subBounds)) return false;
      }
      if (q) {
        const props = sub.feature?.properties ?? {};
        return norm(Object.values(props).join(' ')).includes(q);
      }
      return true;
    });
  }, [effectiveLayerId, filterText, onlyCurrentView, currentBounds, registryTick]);

  const columns = useMemo(() => {
    const set = new Set<string>();
    filteredFeatures.slice(0, 200).forEach((sub) => {
      Object.keys(sub.feature?.properties ?? {}).forEach((k) => {
        if (!SKIP_ATTR_REGEX.test(k)) set.add(k);
      });
    });
    return Array.from(set).slice(0, 14);
  }, [filteredFeatures]);

  if (!isOpen) return null;

  const handleRowClick = (sub: VectorSubLayer) => {
    if (typeof sub.getBounds === 'function') {
      const b = sub.getBounds();
      requestFlyTo({
        bounds: [
          [b.getSouth(), b.getWest()],
          [b.getNorth(), b.getEast()],
        ],
        maxZoom: 16,
      });
    } else if (typeof sub.getLatLng === 'function') {
      const ll = sub.getLatLng();
      requestFlyTo({ center: [ll.lat, ll.lng], zoom: 15 });
    }
    setTimeout(() => {
      sub.openPopup?.();
    }, 350);
  };

  const handleExportCsv = () => {
    if (!filteredFeatures.length) {
      showToast('No hay registros filtrados para exportar.');
      return;
    }
    const allCols = Array.from(
      new Set(
        filteredFeatures.flatMap((sub) =>
          Object.keys(sub.feature?.properties ?? {}).filter((k) => !SKIP_ATTR_REGEX.test(k))
        )
      )
    );
    const quote = (v: unknown) => `"${formatAttrValueText(v).replace(/"/g, '""')}"`;
    const header = [...allCols, 'lat', 'lon'].map(quote).join(';');
    const lines = filteredFeatures.map((sub) => {
      const ll =
        typeof sub.getLatLng === 'function'
          ? sub.getLatLng()
          : typeof sub.getBounds === 'function'
            ? sub.getBounds().getCenter()
            : L.latLng(0, 0);
      const props = (sub.feature?.properties ?? {}) as Record<string, unknown>;
      return [
        ...allCols.map((c) => quote(props[c])),
        ll.lat.toFixed(6),
        ll.lng.toFixed(6),
      ].join(';');
    });

    const blob = new Blob(['\ufeff' + [header, ...lines].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arauco_${effectiveLayerId}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className={`${styles.drawer} no-print`}>
      <div className={styles.drawerBar}>
        <strong>Tabla de atributos</strong>
        <select
          className={styles.drawerSelect}
          aria-label="Seleccionar capa vectorial"
          value={effectiveLayerId}
          onChange={(e) => setSelectedLayerId(e.target.value)}
        >
          {vectorLayerOptions.length === 0 ? (
            <option value="">Sin capas vectoriales activas</option>
          ) : (
            vectorLayerOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))
          )}
        </select>

        <input
          type="search"
          className={styles.drawerSearch}
          placeholder="Buscar en la tabla…"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />

        <label style={{ fontSize: '0.83rem', display: 'inline-flex', gap: 5, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={onlyCurrentView}
            onChange={(e) => setOnlyCurrentView(e.target.checked)}
          />
          Solo la vista actual
        </label>

        <span className={styles.drawerCount}>
          {effectiveLayerId
            ? `${filteredFeatures.length} registros${
                filteredFeatures.length > 500 ? ' (mostrando 500)' : ''
              }`
            : ''}
        </span>

        <span style={{ flex: 1 }} />

        <button
          type="button"
          onClick={handleExportCsv}
          style={{
            background: 'var(--surface)',
            color: 'var(--sea)',
            border: '1px solid var(--sea)',
            borderRadius: 5,
            padding: '4px 10px',
            fontWeight: 600,
            fontSize: '0.82rem',
            cursor: 'pointer',
          }}
        >
          Exportar CSV
        </button>

        <button
          type="button"
          onClick={closeAttributeTable}
          style={{
            background: 'none',
            border: '1px solid var(--line)',
            borderRadius: 5,
            padding: '4px 9px',
            fontSize: '0.82rem',
            cursor: 'pointer',
          }}
        >
          Cerrar
        </button>
      </div>

      <div className={styles.drawerBody}>
        {!effectiveLayerId ? (
          <div className={styles.drawerEmpty}>
            Activa una capa vectorial (puntos, líneas, polígonos o datos locales) para inspeccionar
            su tabla. Las capas de imagen se consultan haciendo clic directamente sobre el mapa.
          </div>
        ) : filteredFeatures.length === 0 ? (
          <div className={styles.drawerEmpty}>
            No hay registros que coincidan con el filtro. Prueba desmarcar «Solo la vista actual» o
            acercarte a la zona de interés.
          </div>
        ) : (
          <table className={styles.attrTable}>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredFeatures.slice(0, 500).map((sub, i) => {
                const props = (sub.feature?.properties ?? {}) as Record<string, unknown>;
                return (
                  <tr key={i} className={styles.attrRow} onClick={() => handleRowClick(sub)}>
                    {columns.map((c) => {
                      const val = props[c];
                      const str = formatAttrValueText(val);
                      const isLink = typeof val === 'string' && /^https?:\/\//i.test(val);
                      return (
                        <td key={c} title={str}>
                          {isLink ? (
                            <a
                              href={val}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              style={{ color: 'var(--sea)', fontWeight: 600 }}
                            >
                              abrir enlace
                            </a>
                          ) : (
                            str
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
