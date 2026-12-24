import { useMemo } from 'react';
import { BASEMAPS } from '../../../config/basemaps';
import { buildMergedGroups, useGisStore } from '../../../store/useGisStore';
import type { PaperOrientation, PaperSize } from '../../../types/gis';
import styles from '../Print.module.css';

export interface MetadataFooterProps {
  crsLabel: string;
  author: string;
  date: string;
  customNotes: string;
  paperSize: PaperSize;
  orientation: PaperOrientation;
}

const PAPER_LABELS: Record<PaperSize, string> = {
  A4: 'ISO A4 (210 × 297 mm)',
  A3: 'ISO A3 (297 × 420 mm)',
  Letter: 'Carta / Letter (216 × 279 mm)',
  Legal: 'Oficio / Legal (216 × 356 mm)',
};

export function MetadataFooter({
  crsLabel,
  author,
  date,
  customNotes,
  paperSize,
  orientation,
}: MetadataFooterProps) {
  const customLayers = useGisStore((s) => s.customLayers);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const basemapId = useGisStore((s) => s.basemapId);
  const climateActive = useGisStore((s) => s.climateActive);

  const dynamicSourcesText = useMemo(() => {
    const groups = buildMergedGroups(customLayers);
    const institutions = new Set<string>();

    const bm = BASEMAPS.find((b) => b.id === basemapId);
    if (bm && !bm.isBlank) {
      institutions.add(bm.name);
    }

    groups.forEach((g) => {
      g.layers.forEach((l) => {
        if (activeLayerIds.includes(l.id) && l.inst) {
          institutions.add(l.inst);
        }
      });
    });

    if (climateActive) {
      institutions.add('Open-Meteo API (Pronóstico Meteorológico)');
    }

    if (institutions.size === 0) {
      return 'Sin capas temáticas activas.';
    }
    return Array.from(institutions).join(' · ');
  }, [customLayers, activeLayerIds, basemapId, climateActive]);

  return (
    <footer className={styles.metaFooter}>
      <div className={styles.metaCell}>
        <strong>Fuentes Cartográficas (capas activas)</strong>
        <div>{dynamicSourcesText}</div>
        {customNotes && (
          <div style={{ color: '#4A5F67', marginTop: 2 }}>{customNotes}</div>
        )}
      </div>

      <div className={styles.metaCell}>
        <strong>Sistema de Referencia y Formato</strong>
        <div>{crsLabel}</div>
        <div style={{ color: '#4A5F67', marginTop: 2 }}>
          Formato: {PAPER_LABELS[paperSize]} ({orientation === 'landscape' ? 'Horizontal' : 'Vertical'})
        </div>
      </div>

      <div className={styles.metaCell}>
        <strong>Elaboración y Fecha</strong>
        <div>{author || 'Geoportal Comunal de Arauco'}</div>
        <div style={{ color: '#4A5F67', marginTop: 2 }}>{date}</div>
      </div>
    </footer>
  );
}
