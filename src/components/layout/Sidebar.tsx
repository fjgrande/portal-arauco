import { useMemo, useRef, useState } from 'react';
import { DOWNLOADS, KIND_LABEL } from '../../config/layers';
import { ATRACTIVO_COLORS } from '../../data/atractivosArauco';
import { useLocalData } from '../../hooks/useLocalData';
import { buildMergedGroups, useGisStore } from '../../store/useGisStore';
import type { LayerDef, LayerPriority, SidebarTab } from '../../types/gis';
import { norm } from '../../utils/formatters';
import { LayerGroupCard } from '../layers/LayerGroupCard';
import { LayerItem } from '../layers/LayerItem';
import { LayerSwatch } from '../layers/LayerSwatch';
import { resolveWmsLegendTargets, WmsLegendGraphic } from '../layers/WmsLegendGraphic';
import styles from './Layout.module.css';

export function Sidebar() {
  const activeTab = useGisStore((s) => s.activeTab);
  const setActiveTab = useGisStore((s) => s.setActiveTab);
  const mobileMenuOpen = useGisStore((s) => s.mobileMenuOpen);
  const setAddLayerModalOpen = useGisStore((s) => s.setAddLayerModalOpen);
  const customLayers = useGisStore((s) => s.customLayers);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const runtimeInfo = useGisStore((s) => s.runtimeInfo);
  const toggleLayer = useGisStore((s) => s.toggleLayer);
  const clearAllLayers = useGisStore((s) => s.clearAllLayers);

  const [catQuery, setCatQuery] = useState('');
  const [clipLocal, setClipLocal] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { loadFiles, isLoadingFile } = useLocalData();
  const mergedGroups = useMemo(() => buildMergedGroups(customLayers), [customLayers]);

  const activeEntries = useMemo(() => {
    const list: Array<{ def: LayerDef; groupColor: string }> = [];
    mergedGroups.forEach((g) => {
      g.layers.forEach((l) => {
        if (activeLayerIds.includes(l.id)) {
          list.push({ def: l, groupColor: g.color });
        }
      });
    });
    return list;
  }, [mergedGroups, activeLayerIds]);

  const catalogRows = useMemo(() => {
    const q = norm(catQuery);
    const serviceRows = mergedGroups.flatMap((g) =>
      g.layers.map((d) => ({
        id: d.id as string | null,
        capa: d.name,
        grupo: g.name,
        inst: d.inst,
        tipo: KIND_LABEL[d.kind],
        prio: (d.prio ?? '—') as LayerPriority,
      }))
    );
    const downloadRows = DOWNLOADS.map((d) => ({
      id: null as string | null,
      capa: d.name,
      grupo: 'Solo descarga',
      inst: d.inst,
      tipo: 'SHP / GeoJSON',
      prio: d.prio,
    }));

    return [...serviceRows, ...downloadRows]
      .filter((r) => !q || norm(`${r.capa} ${r.grupo} ${r.inst} ${r.tipo}`).includes(q))
      .sort(
        (a, b) =>
          (typeof a.prio === 'number' ? a.prio : 9) - (typeof b.prio === 'number' ? b.prio : 9)
      );
  }, [mergedGroups, catQuery]);

  const handleActivateFromCatalog = (id: string | null) => {
    if (!id) {
      setActiveTab('datos');
      return;
    }
    toggleLayer(id, true);
    setActiveTab('capas');
    setTimeout(() => {
      document.getElementById(`l_${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 80);
  };

  const tabs: Array<{ id: SidebarTab; label: string }> = [
    { id: 'capas', label: 'Capas' },
    { id: 'leyenda', label: 'Leyenda' },
    { id: 'catalogo', label: 'Catálogo' },
    { id: 'datos', label: 'Datos locales' },
  ];

  const localUploadedLayers = customLayers.filter((c) => c.layer.kind === 'geojson');

  return (
    <aside className={`${styles.sidebar} ${mobileMenuOpen ? styles.sidebarOpen : ''} no-print`}>
      <div className={styles.tabs} role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`${styles.tabBtn} ${activeTab === t.id ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'capas' && (
        <section className={styles.panel}>
          <p className={styles.hint}>
            Activa capas por tema. El punto de color indica el estado del servicio (verde responde,
            amarillo cargando/alternativo, rojo sin respuesta). Haz clic en el mapa para consultar.
          </p>

          <button
            type="button"
            className={styles.addLayerBtn}
            onClick={() => setAddLayerModalOpen(true)}
          >
            + Agregar capa personalizada
          </button>

          <div className={styles.activeBox} aria-label="Capas activas actualmente">
            <div className={styles.activeBoxHeader}>
              <span className={styles.activeBoxTitle}>
                Capas activas ({activeEntries.length})
              </span>
              {activeEntries.length > 0 && (
                <button
                  type="button"
                  className={styles.clearAllBtn}
                  onClick={clearAllLayers}
                >
                  Apagar todas
                </button>
              )}
            </div>

            {activeEntries.length === 0 ? (
              <p className={styles.activeEmptyHint}>
                Ninguna capa encendida. Abre un grupo temático abajo para activar capas.
              </p>
            ) : (
              <ul className={styles.activeChipsList}>
                {activeEntries.map(({ def, groupColor }) => (
                  <li key={def.id} className={styles.activeChipItem}>
                    <LayerSwatch def={def} groupColor={groupColor} />
                    <span className={styles.activeChipName} title={def.name}>
                      {def.name}
                    </span>
                    <button
                      type="button"
                      className={styles.turnOffBtn}
                      title={`Apagar ${def.name}`}
                      onClick={() => toggleLayer(def.id, false)}
                    >
                      Apagar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {mergedGroups.map((group) => (
            <LayerGroupCard key={group.id} group={group} />
          ))}
        </section>
      )}

      {activeTab === 'leyenda' && (
        <section className={styles.panel}>
          {activeEntries.length === 0 ? (
            <p className={styles.hint}>
              Activa una o más capas en la pestaña Capas para visualizar su simbología.
            </p>
          ) : (
            activeEntries.map(({ def, groupColor }) => {
              const rt = runtimeInfo[def.id];
              const isVector =
                rt?.isVector ??
                (def.kind === 'feature' || def.kind === 'wfs' || def.kind === 'geojson');

              return (
                <div key={def.id} className={styles.legBlock}>
                  <h3>{def.name}</h3>
                  {def.id === 'atractivos_arauco' ? (
                    <>
                      <div className={styles.legItem}>
                        <LayerSwatch
                          def={def}
                          groupColor={groupColor}
                          overridePointColor={ATRACTIVO_COLORS.Natural}
                        />
                        <span>Atractivo natural (Arauco)</span>
                      </div>
                      <div className={styles.legItem}>
                        <LayerSwatch
                          def={def}
                          groupColor={groupColor}
                          overridePointColor={ATRACTIVO_COLORS.Cultural}
                        />
                        <span>Atractivo cultural (Arauco)</span>
                      </div>
                    </>
                  ) : isVector ? (
                    <>
                      <div className={styles.legItem}>
                        <LayerSwatch def={def} groupColor={groupColor} />
                        <span>{def.name}</span>
                      </div>
                      {def.id === 'comunas' && (
                        <div className={styles.legItem}>
                          <LayerSwatch
                            def={def}
                            groupColor={groupColor}
                            overrideBorderColor="#C8553D"
                            overrideBorderWidth={2.5}
                          />
                          <span>Comuna de Arauco</span>
                        </div>
                      )}
                      {def.caleta && (
                        <div className={styles.legItem}>
                          <LayerSwatch
                            def={def}
                            groupColor={groupColor}
                            overridePointColor="#F0AD1A"
                          />
                          <span>Caletas pesqueras</span>
                        </div>
                      )}
                    </>
                  ) : resolveWmsLegendTargets(def, rt) ? (
                    <WmsLegendGraphic def={def} runtime={rt} className={styles.legImg} />
                  ) : rt?.arcLegendGroups?.length ? (
                    rt.arcLegendGroups.map((lg) => (
                      <div key={lg.layerName} style={{ marginBottom: 6 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: 2 }}>
                          {lg.layerName}
                        </div>
                        {lg.items.map((it, idx) => (
                          <div key={idx} className={styles.legItem}>
                            <img src={it.dataUri} alt="" width={18} height={18} />
                            <span>{it.label}</span>
                          </div>
                        ))}
                      </div>
                    ))
                  ) : (
                    <div className={styles.legItem}>
                      <LayerSwatch def={def} groupColor={groupColor} />
                      <span style={{ color: 'var(--ink-2)', fontSize: '0.8rem' }}>
                        Simbología propia del servidor ({def.inst})
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>
      )}

      {activeTab === 'catalogo' && (
        <section className={styles.panel}>
          <p className={styles.hint}>
            Catálogo de servicios verificados (prioridad 1 incorporar ya, 2 contexto, 3 temático).
            Haz clic en una fila para activar la capa.
          </p>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Filtrar por capa, institución o tipo…"
            value={catQuery}
            onChange={(e) => setCatQuery(e.target.value)}
          />
          <table className={styles.catTable}>
            <thead>
              <tr>
                <th>P.</th>
                <th>Capa</th>
                <th>Institución</th>
                <th>Tipo</th>
              </tr>
            </thead>
            <tbody>
              {catalogRows.map((r, idx) => (
                <tr
                  key={`${r.id ?? 'dl'}_${idx}`}
                  className={styles.catRowClick}
                  onClick={() => handleActivateFromCatalog(r.id)}
                >
                  <td>
                    {typeof r.prio === 'number' ? (
                      <span
                        className={`${styles.prioBadge} ${
                          r.prio === 1
                            ? styles.prio1
                            : r.prio === 2
                              ? styles.prio2
                              : styles.prio3
                        }`}
                      >
                        {r.prio}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {r.capa}
                    <br />
                    <span style={{ color: 'var(--ink-2)' }}>{r.grupo}</span>
                  </td>
                  <td>{r.inst}</td>
                  <td>{r.tipo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {activeTab === 'datos' && (
        <section className={styles.panel}>
          <p className={styles.hint}>
            Carga tus propios archivos Shapefile (<code>.zip</code>), <code>.geojson</code> o{' '}
            <code>.kml</code>. Se integran automáticamente al árbol de capas, tabla de atributos y
            leyenda de impresión.
          </p>

          <div
            className={`${styles.dropArea} ${dragOver ? styles.dropAreaOver : ''}`}
            onDragEnter={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setDragOver(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              void loadFiles(e.dataTransfer.files, { clipToArauco: clipLocal });
            }}
          >
            <div>
              {isLoadingFile
                ? 'Procesando archivo…'
                : 'Arrastra un .zip de Shapefile, .geojson o .kml aquí'}
            </div>
            <label
              style={{
                display: 'inline-flex',
                gap: 6,
                alignItems: 'center',
                marginTop: 8,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={clipLocal}
                onChange={(e) => setClipLocal(e.target.checked)}
              />
              Recortar al entorno de Arauco
            </label>
            <br />
            <button
              type="button"
              className={styles.secBtn}
              style={{ marginTop: 8 }}
              onClick={() => fileInputRef.current?.click()}
            >
              Elegir archivo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip,.geojson,.json,.kml"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) {
                  void loadFiles(e.target.files, { clipToArauco: clipLocal });
                }
              }}
            />
          </div>

          {localUploadedLayers.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <h3 style={{ font: '600 1.02rem var(--cond)', margin: '0 0 6px' }}>
                Capas locales cargadas en esta sesión
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {localUploadedLayers.map((entry) => (
                  <LayerItem key={entry.layer.id} def={entry.layer} groupColor="#D1495B" />
                ))}
              </ul>
            </div>
          )}

          <h3 style={{ font: '600 1.02rem var(--cond)', margin: '8px 0 6px' }}>
            Descargas oficiales sin servicio interoperable
          </h3>
          {DOWNLOADS.map((d) => (
            <div key={d.name} className={styles.dlCard}>
              <h3>{d.name}</h3>
              <p>
                {d.inst}. {d.note}
              </p>
              {d.links.map(([label, href]) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ))}
            </div>
          ))}
        </section>
      )}
    </aside>
  );
}
