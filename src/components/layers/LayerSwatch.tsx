import { ATRACTIVO_COLORS } from '../../data/atractivosArauco';
import type { LayerDef } from '../../types/gis';

interface LayerSwatchProps {
  def: LayerDef;
  groupColor: string;
  overrideBorderColor?: string;
  overrideBorderWidth?: number;
  overridePointColor?: string;
}

const POINT_RING_SHADOW =
  '0 0 0 1px rgba(15, 32, 42, 0.58), 0 1.5px 3px rgba(0, 0, 0, 0.32)';

export function LayerSwatch({
  def,
  groupColor,
  overrideBorderColor,
  overrideBorderWidth,
  overridePointColor,
}: LayerSwatchProps) {
  if (overridePointColor) {
    return (
      <span
        style={{
          width: 15,
          height: 15,
          borderRadius: '50%',
          display: 'inline-block',
          flexShrink: 0,
          background: overridePointColor,
          border: '1.5px solid #ffffff',
          boxShadow: POINT_RING_SHADOW,
          boxSizing: 'border-box',
        }}
        aria-hidden="true"
      />
    );
  }

  if (overrideBorderColor) {
    return (
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 3,
          display: 'inline-block',
          flexShrink: 0,
          border: `${overrideBorderWidth ?? 2}px solid ${overrideBorderColor}`,
          background: 'rgba(200, 85, 61, 0.08)',
          boxSizing: 'border-box',
        }}
        aria-hidden="true"
      />
    );
  }

  // Cuadrado rojo sólido para capas WMS puntuales (ej. Atractivos turísticos 2020 SERNATUR)
  if (def.swatchShape === 'square' && def.style) {
    return (
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 2,
          display: 'inline-block',
          flexShrink: 0,
          background: def.style.fillColor ?? def.style.color,
          border: `1.5px solid ${def.style.color}`,
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
          boxSizing: 'border-box',
        }}
        aria-hidden="true"
      />
    );
  }

  // Swatch dual (Natural verde + Cultural terracota) para Atractivos turísticos - Arauco
  if (def.swatchShape === 'dual-atractivos') {
    return (
      <span
        title="Atractivos Naturales (verde) y Culturales (naranjo)"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
        aria-hidden="true"
      >
        <span
          style={{
            width: 13,
            height: 13,
            borderRadius: '50%',
            background: ATRACTIVO_COLORS.Natural,
            border: '1.5px solid #ffffff',
            boxShadow: POINT_RING_SHADOW,
            boxSizing: 'border-box',
            zIndex: 2,
          }}
        />
        <span
          style={{
            width: 13,
            height: 13,
            borderRadius: '50%',
            background: ATRACTIVO_COLORS.Cultural,
            border: '1.5px solid #ffffff',
            boxShadow: POINT_RING_SHADOW,
            boxSizing: 'border-box',
            marginLeft: -4,
            zIndex: 1,
          }}
        />
      </span>
    );
  }

  if (def.icon) {
    return (
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          display: 'inline-grid',
          placeItems: 'center',
          fontSize: 12,
          lineHeight: 1,
          flexShrink: 0,
          background: def.bg ?? '#1F5F7A',
          color: '#fff',
          border: '1.5px solid #ffffff',
          boxShadow: '0 1px 2.5px rgba(0, 0, 0, 0.32)',
          boxSizing: 'border-box',
        }}
        aria-hidden="true"
      >
        {def.icon}
      </span>
    );
  }

  if (!def.style) {
    return (
      <span
        title="Imagen del servidor"
        style={{
          width: 14,
          height: 14,
          borderRadius: 3,
          display: 'inline-block',
          flexShrink: 0,
          border: `1.5px solid ${groupColor}`,
          background: `repeating-linear-gradient(45deg, ${groupColor}33 0 3px, transparent 3px 6px)`,
          boxSizing: 'border-box',
        }}
        aria-hidden="true"
      />
    );
  }

  const s = def.style;
  if (def.geom === 'pt') {
    const diameter = Math.min(16, Math.max(13, Math.round((s.radius ?? 6.5) * 2)));
    return (
      <span
        style={{
          width: diameter,
          height: diameter,
          borderRadius: '50%',
          display: 'inline-block',
          flexShrink: 0,
          background: s.color,
          border: '1.5px solid #ffffff',
          boxShadow: POINT_RING_SHADOW,
          boxSizing: 'border-box',
        }}
        aria-hidden="true"
      />
    );
  }

  if (def.geom === 'ln') {
    return (
      <span
        style={{
          width: 18,
          height: Math.max(3.5, Math.min(5, s.weight ?? 3.5)),
          borderRadius: 2,
          display: 'inline-block',
          flexShrink: 0,
          background: s.dashArray
            ? `repeating-linear-gradient(90deg, ${s.color} 0 5px, transparent 5px 8px)`
            : s.color,
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <span
      style={{
        width: 14,
        height: 14,
        borderRadius: 3,
        display: 'inline-block',
        flexShrink: 0,
        border: `1.5px ${s.dashArray ? 'dashed' : 'solid'} ${s.color}`,
        background: s.fillColor && (s.fillOpacity ?? 0) > 0 ? `${s.fillColor}55` : 'transparent',
        boxSizing: 'border-box',
      }}
      aria-hidden="true"
    />
  );
}
