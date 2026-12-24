import { useRef, useState } from 'react';
import { GROUPS } from '../../config/layers';
import { useLocalData } from '../../hooks/useLocalData';
import { useGisStore } from '../../store/useGisStore';
import type { GeometryKind, LayerDef, LayerKind } from '../../types/gis';
import styles from './Layers.module.css';

function inferKindFromUrl(url: string): LayerKind {
  const clean = url.trim();
  if (/\/wfs(\?|$)/i.test(clean) || /service=wfs/i.test(clean)) return 'wfs';
  if (/\/wms(\?|$)/i.test(clean) || /WMSServer/i.test(clean) || /service=wms/i.test(clean))
    return 'wms';
  if (/\/(FeatureServer|MapServer)\/\d+\/?$/i.test(clean)) return 'feature';
  if (/\/MapServer\/?$/i.test(clean)) return 'dynamic';
  return 'wms';
}

export function AddCustomLayerModal() {
  const isOpen = useGisStore((s) => s.addLayerModalOpen);
  const setOpen = useGisStore((s) => s.setAddLayerModalOpen);
  const addCustomLayer = useGisStore((s) => s.addCustomLayer);
  const showToast = useGisStore((s) => s.showToast);

  const [tab, setTab] = useState<'url' | 'file'>('url');

  // Campos pestaña Servicio URL
  const [url, setUrl] = useState('');
  const [kind, setKind] = useState<LayerKind>('feature');
  const [name, setName] = useState('');
  const [inst, setInst] = useState('Servicio externo');
  const [groupId, setGroupId] = useState('custom');
  const [geom, setGeom] = useState<GeometryKind>('poly');
  const [color, setColor] = useState('#1F5F7A');
  const [wmsLayers, setWmsLayers] = useState('');

  // Campos pestaña Archivo local
  const [fileGroupId, setFileGroupId] = useState('custom');
  const [fileColor, setFileColor] = useState('#D1495B');
  const [fileInst, setFileInst] = useState('Elaboración propia');
  const [clipToArauco, setClipToArauco] = useState(true);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { loadFiles, isLoadingFile } = useLocalData();

  if (!isOpen) return null;

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl);
    if (nextUrl.trim().length > 10) {
      setKind(inferKindFromUrl(nextUrl));
    }
  };

  const handleSubmitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    const cleanName = name.trim();
    if (!cleanUrl || !cleanName) {
      showToast('Completa al menos el nombre de la capa y la URL del servicio.');
      return;
    }

    const isVectorKind = kind === 'feature' || kind === 'wfs';
    const newDef: LayerDef = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      inst: inst.trim() || 'Servicio externo',
      kind,
      url: cleanUrl,
      on: true,
      opacity: 1,
      prio: '—',
      isCustom: true,
      wmsLayers: kind === 'wms' && wmsLayers.trim() ? wmsLayers.trim() : undefined,
      geom: isVectorKind ? geom : undefined,
      style: isVectorKind
        ? {
            color,
            weight: geom === 'ln' ? 2.5 : 1.8,
            fillColor: color,
            fillOpacity: geom === 'poly' ? 0.22 : 0,
            radius: 6,
          }
        : undefined,
      note: 'Capa personalizada agregada desde la interfaz.',
    };

    addCustomLayer(groupId, newDef);
    showToast(`Capa "${cleanName}" agregada y activada.`);
    setUrl('');
    setName('');
    setWmsLayers('');
    setOpen(false);
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || !files.length) return;
    await loadFiles(files, {
      clipToArauco,
      groupId: fileGroupId,
      customColor: fileColor,
      institution: fileInst.trim() || 'Archivo local',
    });
    setOpen(false);
  };

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-layer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <h3 id="add-layer-title">+ Agregar capa personalizada</h3>
          <button type="button" className={styles.modalClose} onClick={() => setOpen(false)}>
            Cerrar
          </button>
        </div>

        <div className={styles.modalTabs}>
          <button
            type="button"
            className={`${styles.modalTabBtn} ${tab === 'url' ? styles.modalTabBtnActive : ''}`}
            onClick={() => setTab('url')}
          >
            1. Servicio Web GIS (URL)
          </button>
          <button
            type="button"
            className={`${styles.modalTabBtn} ${tab === 'file' ? styles.modalTabBtnActive : ''}`}
            onClick={() => setTab('file')}
          >
            2. Archivo Local (SHP / GeoJSON / KML)
          </button>
        </div>

        {tab === 'url' ? (
          <form className={styles.modalBody} onSubmit={handleSubmitUrl}>
            <label className={styles.field}>
              <span>URL del servicio (ArcGIS FeatureServer/MapServer, WMS o WFS)</span>
              <input
                type="url"
                required
                placeholder="https://.../MapServer/0 o https://.../geoserver/.../wms"
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
              />
            </label>

            <div className={styles.fieldRow}>
              <label className={styles.field}>
                <span>Nombre en mapa y leyenda</span>
                <input
                  type="text"
                  required
                  placeholder="Ej. APR Rurales Arauco"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className={styles.field}>
                <span>Institución / Fuente</span>
                <input
                  type="text"
                  placeholder="Ej. DOH / MOP"
                  value={inst}
                  onChange={(e) => setInst(e.target.value)}
                />
              </label>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.field}>
                <span>Tipo de servicio</span>
                <select value={kind} onChange={(e) => setKind(e.target.value as LayerKind)}>
                  <option value="feature">ArcGIS FeatureServer / MapServer/N (Vector)</option>
                  <option value="dynamic">ArcGIS MapServer (Imagen dinámica)</option>
                  <option value="wms">OGC WMS (Imagen)</option>
                  <option value="wfs">OGC WFS (Vector)</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>Grupo temático</span>
                <select value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                  <option value="custom">Capas personalizadas y locales</option>
                  {GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {kind === 'wms' && (
              <label className={styles.field}>
                <span>Nombre técnico de capa WMS (opcional, vacío = autodetectar)</span>
                <input
                  type="text"
                  placeholder="Ej. workspace:nombre_capa"
                  value={wmsLayers}
                  onChange={(e) => setWmsLayers(e.target.value)}
                />
              </label>
            )}

            {(kind === 'feature' || kind === 'wfs') && (
              <div className={styles.fieldRow}>
                <label className={styles.field}>
                  <span>Geometría esperada</span>
                  <select value={geom} onChange={(e) => setGeom(e.target.value as GeometryKind)}>
                    <option value="pt">Puntos</option>
                    <option value="ln">Líneas</option>
                    <option value="poly">Polígonos</option>
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Color de simbología</span>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    style={{ height: 36, width: '100%', padding: 2, cursor: 'pointer' }}
                  />
                </label>
              </div>
            )}

            <button type="submit" className={styles.primaryBtn}>
              Conectar y agregar al mapa
            </button>
          </form>
        ) : (
          <div className={styles.modalBody}>
            <div className={styles.fieldRow}>
              <label className={styles.field}>
                <span>Grupo destino</span>
                <select value={fileGroupId} onChange={(e) => setFileGroupId(e.target.value)}>
                  <option value="custom">Capas personalizadas y locales</option>
                  {GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field}>
                <span>Color de simbología</span>
                <input
                  type="color"
                  value={fileColor}
                  onChange={(e) => setFileColor(e.target.value)}
                  style={{ height: 36, width: '100%', padding: 2, cursor: 'pointer' }}
                />
              </label>
            </div>

            <label className={styles.field}>
              <span>Fuente / Autoría (aparecerá en el pie de lámina)</span>
              <input
                type="text"
                value={fileInst}
                onChange={(e) => setFileInst(e.target.value)}
                placeholder="Ej. SECPLAN Municipalidad de Arauco"
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
              <input
                type="checkbox"
                checked={clipToArauco}
                onChange={(e) => setClipToArauco(e.target.checked)}
              />
              Recortar entidades al entorno comunal de Arauco (incluye Isla Santa María)
            </label>

            <div
              className={`${styles.dropBox} ${dragOver ? styles.dropBoxOver : ''}`}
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
                void handleFilesSelected(e.dataTransfer.files);
              }}
            >
              <p style={{ margin: '0 0 8px', fontWeight: 500 }}>
                {isLoadingFile
                  ? 'Procesando archivo geoespacial…'
                  : 'Arrastra aquí tu Shapefile (.zip), .geojson o .kml'}
              </p>
              <button
                type="button"
                className={styles.primaryBtn}
                disabled={isLoadingFile}
                onClick={() => fileInputRef.current?.click()}
              >
                Seleccionar archivo…
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip,.geojson,.json,.kml"
                multiple
                hidden
                onChange={(e) => void handleFilesSelected(e.target.files)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
