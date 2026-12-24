import { useMemo, useState } from 'react';
import { ATRACTIVO_COLORS } from '../../../data/atractivosArauco';
import { buildMergedGroups, useGisStore } from '../../../store/useGisStore';
import type { LayerDef } from '../../../types/gis';
import { LayerSwatch } from '../../layers/LayerSwatch';
import { resolveWmsLegendTargets, WmsLegendGraphic } from '../../layers/WmsLegendGraphic';
import styles from '../Print.module.css';

export interface LegendWidgetProps {
  columns?: 1 | 2;
}

export function LegendWidget({ columns = 1 }: LegendWidgetProps) {
  const customLayers = useGisStore((s) => s.customLayers);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const runtimeInfo = useGisStore((s) => s.runtimeInfo);
  const [failedWmsLayers, setFailedWmsLayers] = useState<Record<string, boolean>>({});

  const activeItems = useMemo(() => {
    const groups = buildMergedGroups(customLayers);
    const out: Array<{ def: LayerDef; groupColor: string }> = [];
    groups.forEach((g) => {
      g.layers.forEach((l) => {
        if (activeLayerIds.includes(l.id)) {
          out.push({ def: l, groupColor: g.color });
        }
      });
    });
    return out;
  }, [customLayers, activeLayerIds]);

  if (activeItems.length === 0) return null;

  return (
    <aside className={styles.legendWidget} aria-label="Leyenda cartográfica">
      <h3 className={styles.legendTitle}>Simbología / Leyenda</h3>

      <div
        className={styles.legendGrid}
        style={{
          gridTemplateColumns: columns === 2 ? 'repeat(2, minmax(125px, 1fr))' : '1fr',
        }}
      >
        {activeItems.map(({ def, groupColor }) => {
          const rt = runtimeInfo[def.id];
          const isVector =
            rt?.isVector ??
            (def.kind === 'feature' || def.kind === 'wfs' || def.kind === 'geojson');

          if (def.id === 'atractivos_arauco') {
            return (
              <div key={def.id} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div className={styles.legendRow} style={{ fontWeight: 600 }}>
                  <span>{def.name}</span>
                </div>
                <div className={styles.legendRow} style={{ paddingLeft: 4 }}>
                  <LayerSwatch
                    def={def}
                    groupColor={groupColor}
                    overridePointColor={ATRACTIVO_COLORS.Natural}
                  />
                  <span>Atractivo natural</span>
                </div>
                <div className={styles.legendRow} style={{ paddingLeft: 4 }}>
                  <LayerSwatch
                    def={def}
                    groupColor={groupColor}
                    overridePointColor={ATRACTIVO_COLORS.Cultural}
                  />
                  <span>Atractivo cultural</span>
                </div>
              </div>
            );
          }

          if (isVector) {
            return (
              <div key={def.id} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div className={styles.legendRow}>
                  <LayerSwatch def={def} groupColor={groupColor} />
                  <span>{def.name}</span>
                </div>
                {def.id === 'comunas' && (
                  <div className={styles.legendRow}>
                    <LayerSwatch
                      def={def}
                      groupColor={groupColor}
                      overrideBorderColor="#C8553D"
                      overrideBorderWidth={2.5}
                    />
                    <span>Límite Comuna de Arauco</span>
                  </div>
                )}
                {def.caleta && (
                  <div className={styles.legendRow}>
                    <LayerSwatch
                      def={def}
                      groupColor={groupColor}
                      overridePointColor="#F0AD1A"
                    />
                    <span>Caletas pesqueras</span>
                  </div>
                )}
              </div>
            );
          }

          if (rt?.arcLegendGroups?.length) {
            const firstGroup = rt.arcLegendGroups[0];
            return (
              <div key={def.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div className={styles.legendRow} style={{ fontWeight: 600 }}>
                  <span>{def.name}</span>
                </div>
                {firstGroup.items.slice(0, 6).map((it, idx) => (
                  <div key={idx} className={styles.legendRow} style={{ paddingLeft: 6 }}>
                    <img src={it.dataUri} alt="" width={16} height={16} />
                    <span>{it.label || firstGroup.layerName}</span>
                  </div>
                ))}
              </div>
            );
          }

          const wmsTargets = resolveWmsLegendTargets(def, rt);
          if (wmsTargets && !failedWmsLayers[def.id]) {
            return (
              <div key={def.id} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div className={styles.legendRow} style={{ fontWeight: 600 }}>
                  <span>{def.name}</span>
                </div>
                <WmsLegendGraphic
                  def={def}
                  runtime={rt}
                  className={styles.wmsLegendImg}
                  onAllFailed={() =>
                    setFailedWmsLayers((prev) => ({ ...prev, [def.id]: true }))
                  }
                />
              </div>
            );
          }

          return (
            <div key={def.id} className={styles.legendRow}>
              <LayerSwatch def={def} groupColor={groupColor} />
              <span>{def.name}</span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
