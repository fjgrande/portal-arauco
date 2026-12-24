import { useMemo } from 'react';
import { BASEMAPS } from '../../config/basemaps';
import { CLIMATE_VARIABLES, type ClimateVariableId } from '../../config/climateStations';
import { ARAUCO_URBAN } from '../../config/layers';
import {
  DEFAULT_LEFT_LOGO_URLS,
  DEFAULT_LOGOS,
  DEFAULT_RIGHT_LOGO_URLS,
} from '../../config/logos';
import { buildMergedGroups, useGisStore } from '../../store/useGisStore';
import type { PaperOrientation, PaperSize } from '../../types/gis';
import styles from './Print.module.css';

export interface PrintExportActions {
  isExporting: boolean;
  corsBlockedLayerNames: string[];
  lastCorsFailure: boolean;
  onExportPng: () => void;
  onExportPdf: () => void;
  onNativeBrowserPrint: () => void;
}

interface PrintSidebarProps {
  exportActions?: PrintExportActions;
}

export function PrintSidebar({ exportActions }: PrintSidebarProps) {
  const printConfig = useGisStore((s) => s.printConfig);
  const updatePrintConfig = useGisStore((s) => s.updatePrintConfig);
  const basemapId = useGisStore((s) => s.basemapId);
  const setBasemapId = useGisStore((s) => s.setBasemapId);
  const mapCenter = useGisStore((s) => s.mapCenter);
  const mapZoom = useGisStore((s) => s.mapZoom);
  const customLayers = useGisStore((s) => s.customLayers);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const toggleLayer = useGisStore((s) => s.toggleLayer);
  const layerLabels = useGisStore((s) => s.layerLabels);
  const toggleLayerLabels = useGisStore((s) => s.toggleLayerLabels);
  const labelMinZoom = useGisStore((s) => s.labelMinZoom);
  const setLabelMinZoom = useGisStore((s) => s.setLabelMinZoom);
  const runtimeInfo = useGisStore((s) => s.runtimeInfo);
  const climateActive = useGisStore((s) => s.climateActive);
  const setClimateActive = useGisStore((s) => s.setClimateActive);
  const climateVariable = useGisStore((s) => s.climateVariable);
  const setClimateVariable = useGisStore((s) => s.setClimateVariable);

  const allLayersFlat = useMemo(() => {
    const groups = buildMergedGroups(customLayers);
    return groups.flatMap((g) => g.layers.map((l) => ({ ...l, groupName: g.name })));
  }, [customLayers]);

  const handleLogoUpload = (side: 'left' | 'right', file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      if (side === 'left') {
        updatePrintConfig({ logoLeftUrls: [dataUrl] });
      } else {
        updatePrintConfig({ logoRightUrls: [dataUrl] });
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleDefaultLogo = (url: string, side: 'left' | 'right', checked: boolean) => {
    const current = side === 'left' ? printConfig.logoLeftUrls : printConfig.logoRightUrls;
    const next = checked
      ? current.includes(url)
        ? current
        : [...current, url]
      : current.filter((u) => u !== url);
    updatePrintConfig(side === 'left' ? { logoLeftUrls: next } : { logoRightUrls: next });
  };

  return (
    <aside className={`${styles.printSidebar} no-print`} aria-label="Configuración de lámina">
      {/* 1. Exportación */}
      <section className={styles.sideSection}>
        <h3>Exportar Lámina Cartográfica</h3>

        {exportActions &&
          (exportActions.corsBlockedLayerNames.length > 0 || exportActions.lastCorsFailure) && (
            <div className={styles.corsAlert} role="alert">
              <strong>Aviso CORS en capas externas:</strong>{' '}
              {exportActions.corsBlockedLayerNames.length > 0 ? (
                <>
                  Los servidores de{' '}
                  <em>{exportActions.corsBlockedLayerNames.join(', ')}</em> no envían cabeceras{' '}
                  <code>Access-Control-Allow-Origin</code>, por lo que pueden omitirse al capturar
                  el lienzo HTML5.
                </>
              ) : (
                <>Un servidor WMS/MapServer externo bloqueó la lectura directa del canvas.</>
              )}
              <div style={{ marginTop: 5 }}>
                Para incluir esas teselas raster con fidelidad 100%, usa el botón{' '}
                <strong>«Imprimir como PDF del navegador»</strong> (con <code>@page</code> exacto).
              </div>
            </div>
          )}

        <div className={styles.exportBtnRow}>
          <button
            type="button"
            className={styles.exportPrimary}
            disabled={!exportActions || exportActions.isExporting}
            onClick={() => exportActions?.onExportPng()}
          >
            {exportActions?.isExporting ? 'Generando…' : `Descargar PNG (${printConfig.dpi} DPI)`}
          </button>

          <button
            type="button"
            className={styles.exportPrimary}
            disabled={!exportActions || exportActions.isExporting}
            onClick={() => exportActions?.onExportPdf()}
          >
            {exportActions?.isExporting ? 'Generando…' : 'Descargar PDF directo'}
          </button>
        </div>

        <button
          type="button"
          className={styles.exportPrintBtn}
          onClick={() =>
            exportActions ? exportActions.onNativeBrowserPrint() : window.print()
          }
        >
          🖨️ Imprimir como PDF del navegador (@page exacto)
        </button>
      </section>

      {/* 2. Papel y Mapa Base */}
      <section className={styles.sideSection}>
        <h3>Formato de Hoja y Base</h3>

        <div className={styles.ctrlRow2}>
          <label className={styles.ctrlField}>
            <span>Tamaño de papel</span>
            <select
              value={printConfig.paperSize}
              onChange={(e) => updatePrintConfig({ paperSize: e.target.value as PaperSize })}
            >
              <option value="A4">ISO A4 (210 × 297 mm)</option>
              <option value="A3">ISO A3 (297 × 420 mm)</option>
              <option value="Letter">Carta / Letter</option>
              <option value="Legal">Oficio / Legal</option>
            </select>
          </label>

          <label className={styles.ctrlField}>
            <span>Orientación</span>
            <select
              value={printConfig.orientation}
              onChange={(e) =>
                updatePrintConfig({ orientation: e.target.value as PaperOrientation })
              }
            >
              <option value="landscape">Horizontal (Apaisado)</option>
              <option value="portrait">Vertical (Retrato)</option>
            </select>
          </label>
        </div>

        <div className={styles.ctrlRow2}>
          <label className={styles.ctrlField}>
            <span>Resolución raster</span>
            <select
              value={printConfig.dpi}
              onChange={(e) => updatePrintConfig({ dpi: Number(e.target.value) as 150 | 300 })}
            >
              <option value={150}>150 DPI (Rápido / Web)</option>
              <option value={300}>300 DPI (Alta calidad)</option>
            </select>
          </label>

          <label className={styles.ctrlField}>
            <span>Mapa base (principal e inset)</span>
            <select value={basemapId} onChange={(e) => setBasemapId(e.target.value)}>
              {BASEMAPS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* 3. Título y Logos (apilados en columna sin desborde) */}
      <section className={styles.sideSection}>
        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={printConfig.showTitleBlock}
            onChange={(e) => updatePrintConfig({ showTitleBlock: e.target.checked })}
          />
          <span>Cabecera: Título, subtítulo y logos</span>
        </label>

        {printConfig.showTitleBlock && (
          <>
            <label className={styles.ctrlField}>
              <span>Título de la lámina</span>
              <input
                type="text"
                value={printConfig.title}
                onChange={(e) => updatePrintConfig({ title: e.target.value })}
              />
            </label>

            <label className={styles.ctrlField}>
              <span>Subtítulo</span>
              <input
                type="text"
                value={printConfig.subtitle}
                onChange={(e) => updatePrintConfig({ subtitle: e.target.value })}
              />
            </label>

            <div className={styles.logoControlsCol}>
              {/* Bloque Logos Izquierdos */}
              <div className={styles.logoSlotBox}>
                <div className={styles.logoSlotBoxHeader}>
                  <span>Logos lado izquierdo</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <label className={styles.uploadLabelBtn}>
                      Subir imagen…
                      <input
                        type="file"
                        accept="image/png,image/svg+xml,image/jpeg,image/webp"
                        hidden
                        onChange={(e) => {
                          handleLogoUpload('left', e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {printConfig.logoLeftUrls.length > 0 && (
                      <button
                        type="button"
                        className={styles.presetPill}
                        onClick={() => updatePrintConfig({ logoLeftUrls: [] })}
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                </div>

                {printConfig.logoLeftUrls.length > 0 && (
                  <div className={styles.logoPreviewStrip}>
                    {printConfig.logoLeftUrls.map((src, i) => (
                      <img key={i} src={src} alt="" className={styles.logoThumb} />
                    ))}
                  </div>
                )}

                <div className={styles.presetPills}>
                  {DEFAULT_LOGOS.filter((l) => l.defaultSide === 'left').map((item) => {
                    const active = printConfig.logoLeftUrls.includes(item.url);
                    return (
                      <label
                        key={item.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={(e) => toggleDefaultLogo(item.url, 'left', e.target.checked)}
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Bloque Logos Derechos */}
              <div className={styles.logoSlotBox}>
                <div className={styles.logoSlotBoxHeader}>
                  <span>Logos lado derecho</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <label className={styles.uploadLabelBtn}>
                      Subir imagen…
                      <input
                        type="file"
                        accept="image/png,image/svg+xml,image/jpeg,image/webp"
                        hidden
                        onChange={(e) => {
                          handleLogoUpload('right', e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {printConfig.logoRightUrls.length > 0 && (
                      <button
                        type="button"
                        className={styles.presetPill}
                        onClick={() => updatePrintConfig({ logoRightUrls: [] })}
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                </div>

                {printConfig.logoRightUrls.length > 0 && (
                  <div className={styles.logoPreviewStrip}>
                    {printConfig.logoRightUrls.map((src, i) => (
                      <img key={i} src={src} alt="" className={styles.logoThumb} />
                    ))}
                  </div>
                )}

                <div className={styles.presetPills}>
                  {DEFAULT_LOGOS.filter((l) => l.defaultSide === 'right').map((item) => {
                    const active = printConfig.logoRightUrls.includes(item.url);
                    return (
                      <label
                        key={item.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={(e) => toggleDefaultLogo(item.url, 'right', e.target.checked)}
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                className={styles.presetPill}
                onClick={() =>
                  updatePrintConfig({
                    logoLeftUrls: DEFAULT_LEFT_LOGO_URLS,
                    logoRightUrls: DEFAULT_RIGHT_LOGO_URLS,
                  })
                }
              >
                ↺ Restaurar logos oficiales por defecto (/logos)
              </button>
            </div>
          </>
        )}
      </section>

      {/* 4. Elementos Cartográficos */}
      <section className={styles.sideSection}>
        <h3>Elementos Cartográficos</h3>

        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={printConfig.showNorthArrow}
            onChange={(e) => updatePrintConfig({ showNorthArrow: e.target.checked })}
          />
          <span>Flecha de Norte</span>
        </label>

        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={printConfig.showScaleBar}
            onChange={(e) => updatePrintConfig({ showScaleBar: e.target.checked })}
          />
          <span>Escala gráfica y numérica automática</span>
        </label>

        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={printConfig.showCoordinateGrid}
            onChange={(e) => updatePrintConfig({ showCoordinateGrid: e.target.checked })}
          />
          <span>Cuadrícula y marcas de coordenadas (G°M&apos;S&quot;)</span>
        </label>

        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={printConfig.showLegend}
            onChange={(e) => updatePrintConfig({ showLegend: e.target.checked })}
          />
          <span>Leyenda dinámica de capas activas</span>
        </label>

        {printConfig.showLegend && (
          <label className={styles.ctrlField}>
            <span>Columnas de leyenda</span>
            <select
              value={printConfig.legendColumns}
              onChange={(e) =>
                updatePrintConfig({ legendColumns: Number(e.target.value) as 1 | 2 })
              }
            >
              <option value={1}>1 columna (compacta)</option>
              <option value={2}>2 columnas (para muchas capas)</option>
            </select>
          </label>
        )}
      </section>

      {/* 5. Mapa Secundario (Inset sincronizado, arrastrable y redimensionable) */}
      <section className={styles.sideSection}>
        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={printConfig.showInsetMap}
            onChange={(e) => updatePrintConfig({ showInsetMap: e.target.checked })}
          />
          <span>Mapa secundario / Detalle (Inset)</span>
        </label>

        {printConfig.showInsetMap && (
          <>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-2)', lineHeight: 1.35 }}>
              Sincronizado con el mapa base y capas activas. Arrastra su barra superior en la lámina
              para moverlo, o estira su esquina inferior derecha.
            </div>

            <label className={styles.ctrlField}>
              <span>Título del recuadro</span>
              <input
                type="text"
                value={printConfig.insetTitle}
                onChange={(e) => updatePrintConfig({ insetTitle: e.target.value })}
              />
            </label>

            <div className={styles.ctrlField}>
              <span>Encuadres rápidos del Inset</span>
              <div className={styles.presetPills}>
                <button
                  type="button"
                  className={styles.presetPill}
                  onClick={() =>
                    updatePrintConfig({
                      insetTitle: 'Detalle Urbano · Ciudad de Arauco',
                      insetCenter: ARAUCO_URBAN.center,
                      insetZoom: 14,
                    })
                  }
                >
                  Urbano Arauco
                </button>
                <button
                  type="button"
                  className={styles.presetPill}
                  onClick={() =>
                    updatePrintConfig({
                      insetTitle: 'Contexto Regional · Biobío',
                      insetCenter: [-37.15, -72.9],
                      insetZoom: 7.5,
                    })
                  }
                >
                  Contexto Regional
                </button>
                <button
                  type="button"
                  className={styles.presetPill}
                  onClick={() =>
                    updatePrintConfig({
                      insetTitle: 'Isla Santa María',
                      insetCenter: [-37.03, -73.52],
                      insetZoom: 12,
                    })
                  }
                >
                  Isla Sta. María
                </button>
                <button
                  type="button"
                  className={styles.presetPill}
                  onClick={() =>
                    updatePrintConfig({
                      insetCenter: mapCenter,
                      insetZoom: mapZoom,
                    })
                  }
                >
                  Copiar vista actual
                </button>
              </div>
            </div>

            <label className={styles.ctrlField}>
              <span>Zoom del Inset ({printConfig.insetZoom})</span>
              <input
                type="range"
                min={6}
                max={17}
                step={0.5}
                value={printConfig.insetZoom}
                onChange={(e) => updatePrintConfig({ insetZoom: Number(e.target.value) })}
                style={{ accentColor: 'var(--sea)' }}
              />
            </label>

            <div className={styles.ctrlRow2}>
              <label className={styles.ctrlField}>
                <span>Ancho ({printConfig.insetSize.width} px)</span>
                <input
                  type="range"
                  min={150}
                  max={480}
                  step={5}
                  value={printConfig.insetSize.width}
                  onChange={(e) =>
                    updatePrintConfig({
                      insetSize: { ...printConfig.insetSize, width: Number(e.target.value) },
                    })
                  }
                  style={{ accentColor: 'var(--sea)' }}
                />
              </label>

              <label className={styles.ctrlField}>
                <span>Alto ({printConfig.insetSize.height} px)</span>
                <input
                  type="range"
                  min={115}
                  max={380}
                  step={5}
                  value={printConfig.insetSize.height}
                  onChange={(e) =>
                    updatePrintConfig({
                      insetSize: { ...printConfig.insetSize, height: Number(e.target.value) },
                    })
                  }
                  style={{ accentColor: 'var(--sea)' }}
                />
              </label>
            </div>

            <button
              type="button"
              className={styles.presetPill}
              onClick={() =>
                updatePrintConfig({
                  insetPosition: { x: 12, y: 12 },
                  insetSize: { width: 235, height: 175 },
                })
              }
            >
              ↺ Restablecer posición y tamaño del Inset
            </button>
          </>
        )}
      </section>

      {/* 6. Pie Técnico y Fuentes */}
      <section className={styles.sideSection}>
        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={printConfig.showMetadataFooter}
            onChange={(e) => updatePrintConfig({ showMetadataFooter: e.target.checked })}
          />
          <span>Pie técnico (Fuentes, CRS y Autoría)</span>
        </label>

        {printConfig.showMetadataFooter && (
          <>
            <label className={styles.ctrlField}>
              <span>Autor / Unidad elaboradora</span>
              <input
                type="text"
                value={printConfig.author}
                onChange={(e) => updatePrintConfig({ author: e.target.value })}
              />
            </label>

            <div className={styles.ctrlRow2}>
              <label className={styles.ctrlField}>
                <span>Fecha</span>
                <input
                  type="text"
                  value={printConfig.date}
                  onChange={(e) => updatePrintConfig({ date: e.target.value })}
                />
              </label>

              <label className={styles.ctrlField}>
                <span>Sistema de referencia</span>
                <input
                  type="text"
                  value={printConfig.crsLabel}
                  onChange={(e) => updatePrintConfig({ crsLabel: e.target.value })}
                />
              </label>
            </div>

            <label className={styles.ctrlField}>
              <span>Nota metodológica / Observación</span>
              <textarea
                rows={2}
                value={printConfig.customNotes}
                onChange={(e) => updatePrintConfig({ customNotes: e.target.value })}
              />
            </label>
          </>
        )}
      </section>

      {/* 7. Control rápido de Clima y Capas activas */}
      <section className={styles.sideSection}>
        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={climateActive}
            onChange={(e) => setClimateActive(e.target.checked)}
          />
          <span>🌤️ Incluir capa de Pronóstico Climático</span>
        </label>

        {climateActive && (
          <label className={styles.ctrlField}>
            <span>Variable meteorológica en lámina</span>
            <select
              value={climateVariable}
              onChange={(e) => setClimateVariable(e.target.value as ClimateVariableId)}
            >
              {CLIMATE_VARIABLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.icon} {v.name} ({v.unit})
                </option>
              ))}
            </select>
          </label>
        )}

        <h3>Capas temáticas visibles ({activeLayerIds.length})</h3>
        <label className={styles.ctrlField}>
          <span>Zoom mínimo para mostrar etiquetas fijas</span>
          <select
            value={labelMinZoom}
            onChange={(e) => setLabelMinZoom(Number(e.target.value))}
          >
            <option value={0}>Mostrar siempre (cualquier zoom)</option>
            <option value={10}>Desde zoom 10+</option>
            <option value={11}>Desde zoom 11+</option>
            <option value={12}>Desde zoom 12+ (evita solapamiento comunal)</option>
            <option value={13}>Desde zoom 13+ (escala urbana)</option>
            <option value={14}>Desde zoom 14+ (solo detalle)</option>
          </select>
        </label>
        <div
          style={{
            maxHeight: 190,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
            fontSize: '0.8rem',
            paddingRight: 2,
          }}
        >
          {allLayersFlat.map((l) => {
            const isOn = activeLayerIds.includes(l.id);
            const isVec =
              runtimeInfo[l.id]?.isVector ??
              (l.kind === 'feature' || l.kind === 'wfs' || l.kind === 'geojson');
            const lblOn = Boolean(layerLabels[l.id]);
            return (
              <div
                key={l.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: 'pointer',
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isOn}
                    onChange={(e) => toggleLayer(l.id, e.target.checked)}
                    style={{ accentColor: 'var(--sea)', flexShrink: 0 }}
                  />
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={l.name}
                  >
                    {l.name}
                  </span>
                </label>

                {isOn && isVec && (
                  <button
                    type="button"
                    className={styles.presetPill}
                    title="Activar/desactivar etiquetas fijas arrastrables"
                    style={
                      lblOn
                        ? {
                            background: 'var(--sea)',
                            color: '#fff',
                            borderColor: 'var(--sea)',
                            fontWeight: 600,
                            flexShrink: 0,
                          }
                        : { flexShrink: 0 }
                    }
                    onClick={() => toggleLayerLabels(l.id)}
                  >
                    {lblOn ? '🏷️ ON' : '🏷️'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
