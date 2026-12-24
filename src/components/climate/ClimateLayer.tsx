import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import {
  CLIMATE_STATIONS,
  type ClimateStation,
  type ClimateVariableId,
  getClimateVariableDef,
  interpolateVariableHex,
  interpolateVariableRgb,
  wmoWeatherEmoji,
} from '../../config/climateStations';
import { AREA } from '../../config/layers';
import {
  getForecastVariableValue,
  type StationDayForecast,
  useClimateData,
} from '../../hooks/useClimateData';
import { useGisStore } from '../../store/useGisStore';
import { esc } from '../../utils/formatters';

interface ClimateLayerProps {
  map: L.Map | null;
  compact?: boolean;
}

/**
 * Genera una imagen PNG (Data URL) con interpolación espacial suave IDW (Inverse Distance Weighting)
 * sobre el entorno de Arauco. Al ser un Data URL local no contamina el canvas por CORS.
 */
function buildIdwSurfaceDataUrl(
  samples: Array<{ lat: number; lon: number; value: number }>,
  variable: ClimateVariableId
): string | null {
  if (samples.length === 0) return null;

  const width = 132;
  const height = 118;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  const [minLon, minLat, maxLon, maxLat] = AREA;
  const lonSpan = maxLon - minLon;
  const latSpan = maxLat - minLat;

  for (let py = 0; py < height; py++) {
    // py = 0 es el borde Norte (maxLat)
    const lat = maxLat - ((py + 0.5) / height) * latSpan;
    for (let px = 0; px < width; px++) {
      const lon = minLon + ((px + 0.5) / width) * lonSpan;

      let weightedSum = 0;
      let weightTotal = 0;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const dLat = lat - s.lat;
        const dLon = (lon - s.lon) * 0.8; // corrección coseno aprox. a 37°S
        const distSq = dLat * dLat + dLon * dLon;
        if (distSq < 1e-7) {
          weightedSum = s.value;
          weightTotal = 1;
          break;
        }
        const w = 1 / Math.pow(distSq, 1.15); // IDW p ≈ 2.3
        weightedSum += s.value * w;
        weightTotal += w;
      }

      const val = weightedSum / (weightTotal || 1);
      const [r, g, b] = interpolateVariableRgb(variable, val);

      // En precipitación, dejar zonas secas (< 0.15 mm) casi transparentes como radar meteorológico
      let alpha = 118;
      if (variable === 'precip') {
        alpha = val < 0.12 ? 0 : Math.min(155, Math.round(55 + val * 5));
      }

      const idx = (py * width + px) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

function buildPopupHtml(station: ClimateStation, allDays: StationDayForecast[]): string {
  const rows = allDays
    .map((d, idx) => {
      const [y, m, day] = d.date.split('-').map(Number);
      const dt = new Date(y, (m ?? 1) - 1, day ?? 1);
      const label =
        idx === 0
          ? 'Hoy'
          : dt.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric' });
      return `<tr>
        <td style="text-transform:capitalize">${esc(label)}</td>
        <td style="text-align:center">${wmoWeatherEmoji(d.weatherCode)}</td>
        <td><strong>${d.tmax.toFixed(1)}°</strong> / ${d.tmin.toFixed(1)}°</td>
        <td>${d.precip.toFixed(1)} mm (${Math.round(d.precipProb)}%)</td>
        <td>${Math.round(d.wind)} km/h</td>
        <td>${d.uv.toFixed(1)}</td>
      </tr>`;
    })
    .join('');

  return `<div class="pp">
    <h4>🌤️ ${esc(station.name)} · <span style="font-weight:500;color:#4A5F67">${esc(station.sector)}</span></h4>
    <table>
      <thead>
        <tr style="border-bottom:2px solid #d3dddf;font-size:0.74rem;color:#1F5F7A">
          <th>Día</th><th></th><th>Máx/Mín</th><th>Lluvia</th><th>Viento</th><th>UV</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p style="margin:6px 0 0;font-size:0.72rem;color:#4A5F67">Fuente: Pronóstico Open-Meteo (6 días)</p>
  </div>`;
}

export function ClimateLayer({ map, compact = false }: ClimateLayerProps) {
  const climateActive = useGisStore((s) => s.climateActive);
  const climateVariable = useGisStore((s) => s.climateVariable);
  const climateDayIndex = useGisStore((s) => s.climateDayIndex);
  const climateShowGrid = useGisStore((s) => s.climateShowGrid);
  const climateShowLabels = useGisStore((s) => s.climateShowLabels);

  const { dataset } = useClimateData();

  const overlayRef = useRef<L.ImageOverlay | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!map) return;

    if (!map.getPane('p_climate_grid')) {
      const gp = map.createPane('p_climate_grid');
      gp.style.zIndex = '385';
      gp.style.pointerEvents = 'none';
    }
    if (!map.getPane('p_climate_labels')) {
      const lp = map.createPane('p_climate_labels');
      lp.style.zIndex = '635';
    }

    const cleanup = () => {
      if (overlayRef.current) {
        map.removeLayer(overlayRef.current);
        overlayRef.current = null;
      }
      if (markersGroupRef.current) {
        map.removeLayer(markersGroupRef.current);
        markersGroupRef.current = null;
      }
    };

    if (!climateActive || !dataset) {
      cleanup();
      return cleanup;
    }

    cleanup();

    const varDef = getClimateVariableDef(climateVariable);
    const samples: Array<{
      station: ClimateStation;
      forecast: StationDayForecast;
      allDays: StationDayForecast[];
      value: number;
    }> = [];

    CLIMATE_STATIONS.forEach((station) => {
      const stationDays = dataset.byStation[station.id];
      const fc = stationDays?.[climateDayIndex] ?? stationDays?.[0];
      if (!fc) return;
      samples.push({
        station,
        forecast: fc,
        allDays: stationDays,
        value: getForecastVariableValue(fc, climateVariable),
      });
    });

    // 1. Superficie interpolada suave (IDW)
    if (climateShowGrid && samples.length > 0) {
      const dataUrl = buildIdwSurfaceDataUrl(
        samples.map((s) => ({ lat: s.station.lat, lon: s.station.lon, value: s.value })),
        climateVariable
      );
      if (dataUrl) {
        const bounds = L.latLngBounds([AREA[1], AREA[0]], [AREA[3], AREA[2]]);
        const ov = L.imageOverlay(dataUrl, bounds, {
          pane: 'p_climate_grid',
          interactive: false,
          opacity: 1,
        });
        ov.addTo(map);
        overlayRef.current = ov;
      }
    }

    // 2. Marcadores con valor meteorológico y etiqueta de localidad
    if (climateShowLabels && samples.length > 0) {
      const group = L.layerGroup();
      samples.forEach(({ station, forecast, allDays, value }) => {
        const bg = interpolateVariableHex(climateVariable, value);
        const formatted =
          climateVariable === 'tmax' || climateVariable === 'tmin'
            ? `${value.toFixed(1)}°`
            : `${value.toFixed(varDef.decimals)} ${varDef.unit}`;

        const windArrowHtml =
          climateVariable === 'wind'
            ? `<span style="display:inline-block;margin-left:3px;transform:rotate(${
                (forecast.windDir + 180) % 360
              }deg)" title="Dirección viento ${Math.round(forecast.windDir)}°">↑</span>`
            : '';

        const fontSize = compact ? '10px' : '11.5px';
        const pad = compact ? '1px 5px' : '2px 7px';
        const nameHtml = compact
          ? ''
          : `<div style="margin-top:1px;font:600 10px/1.1 var(--cond);color:#17313B;background:rgba(255,255,255,0.88);padding:1px 4px;border-radius:3px;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,0.2)">${esc(
              station.name
            )}</div>`;

        const html = `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%)">
          <div style="background:${bg};color:#fff;text-shadow:0 1px 2px rgba(0,0,0,0.65);font:700 ${fontSize}/1.2 var(--font);padding:${pad};border-radius:999px;border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(15,32,42,0.5),0 2px 5px rgba(0,0,0,0.32);white-space:nowrap">
            ${esc(formatted)}${windArrowHtml}
          </div>
          ${nameHtml}
        </div>`;

        const icon = L.divIcon({
          className: '',
          html,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
          popupAnchor: [0, -14],
        });

        const marker = L.marker([station.lat, station.lon], {
          icon,
          pane: 'p_climate_labels',
          keyboard: false,
        });

        if (!compact) {
          marker.bindPopup(() => buildPopupHtml(station, allDays), { maxWidth: 380 });
        }

        marker.addTo(group);
      });

      group.addTo(map);
      markersGroupRef.current = group;
    }

    return cleanup;
  }, [
    map,
    compact,
    climateActive,
    climateVariable,
    climateDayIndex,
    climateShowGrid,
    climateShowLabels,
    dataset,
  ]);

  return null;
}
