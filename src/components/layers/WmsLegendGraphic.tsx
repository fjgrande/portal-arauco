import { useEffect, useMemo, useState } from 'react';
import type { LayerDef, RuntimeLayerInfo } from '../../types/gis';

interface WmsLegendGraphicProps {
  def: LayerDef;
  runtime?: RuntimeLayerInfo;
  className?: string;
  onAllFailed?: () => void;
}

export function resolveWmsLegendTargets(
  def: LayerDef,
  runtime?: RuntimeLayerInfo
): { baseUrl: string; layerNames: string[] } | null {
  const isWmsActive =
    def.kind === 'wms' || (def.kind === 'wfs' && runtime?.isVector === false && Boolean(runtime?.wmsUrl));
  if (!isWmsActive) return null;

  const baseUrl = (runtime?.wmsUrl || def.url.replace(/\/wfs$/i, '/wms')).split('?')[0];
  let layerNames = runtime?.wmsNames?.filter(Boolean) ?? [];

  if (layerNames.length === 0) {
    if (def.wmsLayers) {
      layerNames = def.wmsLayers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      const geoServerWs = baseUrl.split('/geoserver/')[1]?.split('/')[0];
      if (geoServerWs) {
        layerNames = [geoServerWs];
      }
    }
  }

  if (!baseUrl || layerNames.length === 0) return null;
  return { baseUrl, layerNames };
}

function SingleWmsLayerLegend({
  baseUrl,
  layerName,
  alt,
  className,
  onExhausted,
}: {
  baseUrl: string;
  layerName: string;
  alt: string;
  className?: string;
  onExhausted: () => void;
}) {
  const candidates = useMemo(() => {
    const enc = encodeURIComponent(layerName);
    const sep = baseUrl.includes('?') ? '&' : '?';
    return [
      `${baseUrl}${sep}SERVICE=WMS&VERSION=1.1.1&REQUEST=GetLegendGraphic&FORMAT=image/png&TRANSPARENT=true&WIDTH=22&HEIGHT=22&LAYER=${enc}&LEGEND_OPTIONS=fontAntiAliasing:true;fontSize:12;dpi:96`,
      `${baseUrl}${sep}service=WMS&version=1.1.1&request=GetLegendGraphic&format=image/png&layer=${enc}`,
      `${baseUrl}${sep}service=WMS&version=1.3.0&sld_version=1.1.0&request=GetLegendGraphic&format=image/png&layer=${enc}`,
    ];
  }, [baseUrl, layerName]);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [candidates]);

  if (attempt >= candidates.length) {
    return null;
  }

  return (
    <img
      src={candidates[attempt]}
      alt={alt}
      className={className}
      style={{
        display: 'block',
        maxWidth: '100%',
        maxHeight: 165,
        minHeight: 20,
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
      }}
      onError={() => {
        const next = attempt + 1;
        setAttempt(next);
        if (next >= candidates.length) {
          onExhausted();
        }
      }}
    />
  );
}

export function WmsLegendGraphic({
  def,
  runtime,
  className,
  onAllFailed,
}: WmsLegendGraphicProps) {
  const targets = useMemo(() => resolveWmsLegendTargets(def, runtime), [def, runtime]);
  const [failedCount, setFailedCount] = useState(0);

  useEffect(() => {
    setFailedCount(0);
  }, [targets?.baseUrl, targets?.layerNames.join(',')]);

  if (!targets) return null;

  const total = targets.layerNames.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {targets.layerNames.slice(0, 4).map((layerName) => (
        <SingleWmsLayerLegend
          key={`${targets.baseUrl}_${layerName}`}
          baseUrl={targets.baseUrl}
          layerName={layerName}
          alt={`Simbología WMS ${def.name}`}
          className={className}
          onExhausted={() => {
            setFailedCount((prev) => {
              const next = prev + 1;
              if (next >= total) {
                onAllFailed?.();
              }
              return next;
            });
          }}
        />
      ))}
      {failedCount >= total && null}
    </div>
  );
}
