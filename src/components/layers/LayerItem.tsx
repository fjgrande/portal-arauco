import { useState } from 'react';
import { KIND_LABEL } from '../../config/layers';
import { useGisStore } from '../../store/useGisStore';
import type { LayerDef } from '../../types/gis';
import { computeLayerBounds } from '../../utils/featureRegistry';
import { LayerSwatch } from './LayerSwatch';
import styles from './Layers.module.css';

interface LayerItemProps {
  def: LayerDef;
  groupColor: string;
}

export function LayerItem({ def, groupColor }: LayerItemProps) {
  const [showInfo, setShowInfo] = useState(false);
  const [wmsDraft, setWmsDraft] = useState('');

  const isActive = useGisStore((s) => s.activeLayerIds.includes(def.id));
  const opacity = useGisStore((s) => s.layerOpacities[def.id] ?? def.opacity ?? 1);
  const labelsOn = useGisStore((s) => Boolean(s.layerLabels[def.id]));
  const labelMinZoom = useGisStore((s) => s.labelMinZoom);
  const mapZoom = useGisStore((s) => s.mapZoom);
  const hasCustomOffsets = useGisStore((s) =>
    Object.keys(s.labelOffsets).some((k) => k.startsWith(`${def.id}::`))
  );
  const runtime = useGisStore((s) => s.runtimeInfo[def.id]);

  const toggleLayer = useGisStore((s) => s.toggleLayer);
  const setLayerOpacity = useGisStore((s) => s.setLayerOpacity);
  const toggleLayerLabels = useGisStore((s) => s.toggleLayerLabels);
  const setLabelMinZoom = useGisStore((s) => s.setLabelMinZoom);
  const resetLayerLabelOffsets = useGisStore((s) => s.resetLayerLabelOffsets);
  const setManualWmsOverride = useGisStore((s) => s.setManualWmsOverride);
  const removeCustomLayer = useGisStore((s) => s.removeCustomLayer);
  const requestFlyTo = useGisStore((s) => s.requestFlyTo);
  const flyToHome = useGisStore((s) => s.flyToHome);
  const openAttributeTable = useGisStore((s) => s.openAttributeTable);
  const showToast = useGisStore((s) => s.showToast);

  const status = runtime?.status ?? '';
  const dotClass =
    status === 'loading'
      ? `${styles.dot} ${styles.dotLoading}`
      : status === 'ok'
        ? `${styles.dot} ${styles.dotOk}`
        : status === 'warn'
          ? `${styles.dot} ${styles.dotWarn}`
          : status === 'error'
            ? `${styles.dot} ${styles.dotError}`
            : styles.dot;

  const canShowTable =
    (def.kind === 'feature' || def.kind === 'wfs' || def.kind === 'geojson') &&
    runtime?.isVector !== false;

  const handleZoom = () => {
    const b = computeLayerBounds(def.id);
    if (b && b.isValid()) {
      requestFlyTo({
        bounds: [
          [b.getSouth(), b.getWest()],
          [b.getNorth(), b.getEast()],
        ],
        maxZoom: 15,
      });
    } else {
      flyToHome();
    }
  };

  const handleApplyWmsName = () => {
    const val = (wmsDraft || runtime?.wmsNames?.join(',') || '').trim();
    if (!val) return;
    setManualWmsOverride(def.id, val);
    showToast(` Parámetro WMS actualizado: ${val}`);
  };

  let tagText = KIND_LABEL[def.kind];
  if (def.kind === 'geojson' && def.featureCount !== undefined) {
    if (def.isCustom) {
      tagText =
        def.totalUnclippedCount && def.totalUnclippedCount !== def.featureCount
          ? `${def.featureCount}/${def.totalUnclippedCount}`
          : `Local · ${def.featureCount}`;
    } else {
      tagText = `Catastro · ${def.featureCount}`;
    }
  }

  return (
    <li className={styles.lyr} id={`l_${def.id}`}>
      <div className={styles.row}>
        <label className={styles.label}>
          <input
            type="checkbox"
            className={styles.checkbox}
            checked={isActive}
            onChange={(e) => toggleLayer(def.id, e.target.checked)}
          />
          <LayerSwatch def={def} groupColor={groupColor} />
          <span className={styles.layerName}>{def.name}</span>
        </label>

        <span className={dotClass} title={runtime?.message || status} aria-hidden="true" />
        <span className={styles.tag}>{tagText}</span>

        <div className={styles.actionsRight}>
          <button
            type="button"
            className={styles.ib}
            onClick={() => setShowInfo((v) => !v)}
            aria-expanded={showInfo}
          >
            Ficha
          </button>
          {def.isCustom && (
            <button
              type="button"
              className={`${styles.ib} ${styles.ibDanger}`}
              title="Quitar capa personalizada"
              onClick={() => removeCustomLayer(def.id)}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {isActive && (
        <div className={styles.extraOp}>
          <span>Opacidad</span>
          <input
            type="range"
            className={styles.range}
            min={0}
            max={100}
            value={Math.round(opacity * 100)}
            onChange={(e) => setLayerOpacity(def.id, Number(e.target.value) / 100)}
            aria-label={`Opacidad de ${def.name}`}
          />
          <button type="button" className={styles.ib} onClick={handleZoom}>
            Zoom
          </button>
          {canShowTable && (
            <>
              <button
                type="button"
                className={styles.ib}
                onClick={() => openAttributeTable(def.id)}
              >
                Tabla
              </button>
              <button
                type="button"
                className={styles.ib}
                aria-pressed={labelsOn}
                title="Fijar etiquetas sobre el mapa (arrastrables para evitar solapamientos)"
                style={
                  labelsOn
                    ? {
                        background: 'var(--sea)',
                        color: '#ffffff',
                        borderColor: 'var(--sea)',
                        fontWeight: 600,
                      }
                    : undefined
                }
                onClick={() => {
                  const next = !labelsOn;
                  toggleLayerLabels(def.id, next);
                  if (next && mapZoom < labelMinZoom) {
                    showToast(
                      `Etiquetas activadas (visibles desde zoom ${labelMinZoom}+; acércate o ajusta el zoom mínimo)`
                    );
                  }
                }}
              >
                {labelsOn ? 'Etiquetas: ON' : 'Etiquetas'}
              </button>
            </>
          )}
        </div>
      )}

      {isActive && canShowTable && labelsOn && (
        <div
          style={{
            marginTop: 5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 6,
            fontSize: '0.76rem',
            color: 'var(--ink-2)',
            background: 'var(--foam)',
            padding: '4px 7px',
            borderRadius: 5,
          }}
        >
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span>Mostrar desde zoom:</span>
            <select
              value={labelMinZoom}
              onChange={(e) => setLabelMinZoom(Number(e.target.value))}
              style={{
                padding: '1px 4px',
                borderRadius: 4,
                border: '1px solid var(--line)',
                background: 'var(--surface)',
                fontSize: '0.75rem',
              }}
            >
              <option value={0}>Siempre</option>
              <option value={10}>10+</option>
              <option value={11}>11+</option>
              <option value={12}>12+ (recomendado)</option>
              <option value={13}>13+ (urbano)</option>
              <option value={14}>14+ (detalle)</option>
            </select>
          </label>

          {hasCustomOffsets ? (
            <button
              type="button"
              className={styles.ib}
              style={{ fontSize: '0.73rem', padding: '1px 6px' }}
              onClick={() => {
                resetLayerLabelOffsets(def.id);
                showToast(`Posición de etiquetas restablecida en ${def.name}`);
              }}
            >
              ↺ Posiciones
            </button>
          ) : (
            <span style={{ fontSize: '0.72rem' }}>Arrastra cualquier etiqueta para moverla</span>
          )}
        </div>
      )}

      {isActive && (status === 'error' || status === 'warn') && runtime?.message && (
        <div className={styles.msg}>{runtime.message}</div>
      )}

      {isActive && runtime?.manualWmsPrompt && (
        <div className={styles.wmsManualBox}>
          <div>
            GetCapabilities bloqueado por CORS. Se usó el workspace por defecto (
            <code>{runtime.wmsNames?.join(',')}</code>). Puedes ajustar el nombre técnico WMS:
          </div>
          <div className={styles.wmsManualRow}>
            <input
              type="text"
              className={styles.wmsManualInput}
              defaultValue={runtime.wmsNames?.join(',') || ''}
              onChange={(e) => setWmsDraft(e.target.value)}
              aria-label="Nombre de capa WMS"
            />
            <button type="button" className={styles.ib} onClick={handleApplyWmsName}>
              Aplicar
            </button>
          </div>
        </div>
      )}

      {showInfo && (
        <div className={styles.extraInfo}>
          <dl className={styles.dl}>
            <dt>Institución</dt>
            <dd>{def.inst}</dd>
            <dt>Acceso</dt>
            <dd>
              {KIND_LABEL[def.kind]}
              {def.minZoom ? ` (visible desde zoom ${def.minZoom})` : ''}
            </dd>
            {!def.url.startsWith('local://') && (
              <>
                <dt>URL</dt>
                <dd>
                  <a href={def.url} target="_blank" rel="noopener noreferrer">
                    {def.url}
                  </a>
                </dd>
              </>
            )}
            {def.alt && (
              <>
                <dt>Alternativa</dt>
                <dd>{def.alt}</dd>
              </>
            )}
            {def.note && (
              <>
                <dt>Nota</dt>
                <dd>{def.note}</dd>
              </>
            )}
            <dt>Prioridad</dt>
            <dd>{def.prio ?? '—'}</dd>
          </dl>
        </div>
      )}
    </li>
  );
}
