import { useEffect, useState } from 'react';
import {
  CLIMATE_STATIONS,
  type ClimateVariableId,
} from '../config/climateStations';
import { useGisStore } from '../store/useGisStore';

export interface StationDayForecast {
  date: string;
  weatherCode: number;
  tmax: number;
  tmin: number;
  precip: number;
  precipProb: number;
  wind: number;
  windDir: number;
  uv: number;
  et0: number;
}

export interface ClimateDataset {
  fetchedAt: number;
  days: string[]; // ISO YYYY-MM-DD (6 días: Hoy + 5)
  byStation: Record<string, StationDayForecast[]>;
}

interface OpenMeteoSingleResponse {
  daily?: {
    time?: string[];
    weather_code?: Array<number | null>;
    temperature_2m_max?: Array<number | null>;
    temperature_2m_min?: Array<number | null>;
    precipitation_sum?: Array<number | null>;
    precipitation_probability_max?: Array<number | null>;
    wind_speed_10m_max?: Array<number | null>;
    wind_direction_10m_dominant?: Array<number | null>;
    uv_index_max?: Array<number | null>;
    et0_fao_evapotranspiration?: Array<number | null>;
  };
}

const CACHE_KEY = 'arauco_openmeteo_forecast_v1';
const CACHE_TTL_MS = 45 * 60 * 1000; // 45 minutos

let memoryCache: ClimateDataset | null = null;
let inflightPromise: Promise<ClimateDataset> | null = null;

function readCachedDataset(): ClimateDataset | null {
  if (memoryCache && Date.now() - memoryCache.fetchedAt < CACHE_TTL_MS) {
    return memoryCache;
  }
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClimateDataset;
    if (
      parsed &&
      parsed.fetchedAt &&
      Date.now() - parsed.fetchedAt < CACHE_TTL_MS &&
      Array.isArray(parsed.days) &&
      parsed.days.length > 0
    ) {
      memoryCache = parsed;
      return parsed;
    }
  } catch {
    // ignore invalid cache
  }
  return null;
}

export function clearClimateCache(): void {
  memoryCache = null;
  inflightPromise = null;
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

async function fetchOpenMeteoForecast(): Promise<ClimateDataset> {
  const cached = readCachedDataset();
  if (cached) return cached;
  if (inflightPromise) return inflightPromise;

  inflightPromise = (async (): Promise<ClimateDataset> => {
    const lats = CLIMATE_STATIONS.map((s) => s.lat.toFixed(4)).join(',');
    const lons = CLIMATE_STATIONS.map((s) => s.lon.toFixed(4)).join(',');

    const params = new URLSearchParams({
      latitude: lats,
      longitude: lons,
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_sum',
        'precipitation_probability_max',
        'wind_speed_10m_max',
        'wind_direction_10m_dominant',
        'uv_index_max',
        'et0_fao_evapotranspiration',
      ].join(','),
      timezone: 'America/Santiago',
      forecast_days: '6',
    });

    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const rawJson = (await res.json()) as OpenMeteoSingleResponse | OpenMeteoSingleResponse[];
    const list = Array.isArray(rawJson) ? rawJson : [rawJson];

    const days = list[0]?.daily?.time ?? [];
    const byStation: Record<string, StationDayForecast[]> = {};

    CLIMATE_STATIONS.forEach((station, idx) => {
      const d = list[idx]?.daily;
      const times = d?.time ?? days;
      byStation[station.id] = times.map((dateStr, dayIdx) => ({
        date: dateStr,
        weatherCode: Number(d?.weather_code?.[dayIdx] ?? 1),
        tmax: Number(d?.temperature_2m_max?.[dayIdx] ?? 0),
        tmin: Number(d?.temperature_2m_min?.[dayIdx] ?? 0),
        precip: Number(d?.precipitation_sum?.[dayIdx] ?? 0),
        precipProb: Number(d?.precipitation_probability_max?.[dayIdx] ?? 0),
        wind: Number(d?.wind_speed_10m_max?.[dayIdx] ?? 0),
        windDir: Number(d?.wind_direction_10m_dominant?.[dayIdx] ?? 0),
        uv: Number(d?.uv_index_max?.[dayIdx] ?? 0),
        et0: Number(d?.et0_fao_evapotranspiration?.[dayIdx] ?? 0),
      }));
    });

    const dataset: ClimateDataset = {
      fetchedAt: Date.now(),
      days,
      byStation,
    };

    memoryCache = dataset;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(dataset));
    } catch {
      // ignore storage quota errors
    }

    return dataset;
  })();

  try {
    const result = await inflightPromise;
    return result;
  } finally {
    inflightPromise = null;
  }
}

export function getForecastVariableValue(
  forecast: StationDayForecast,
  variable: ClimateVariableId
): number {
  switch (variable) {
    case 'tmax':
      return forecast.tmax;
    case 'tmin':
      return forecast.tmin;
    case 'precip':
      return forecast.precip;
    case 'wind':
      return forecast.wind;
    case 'uv':
      return forecast.uv;
    case 'et0':
      return forecast.et0;
  }
}

export function useClimateData() {
  const climateActive = useGisStore((s) => s.climateActive);
  const climateRefreshSeq = useGisStore((s) => s.climateRefreshSeq);
  const showToast = useGisStore((s) => s.showToast);

  const [dataset, setDataset] = useState<ClimateDataset | null>(() => readCachedDataset());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!climateActive) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchOpenMeteoForecast()
      .then((data) => {
        if (!cancelled) {
          setDataset(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Error de red';
          setError(msg);
          setLoading(false);
          showToast(`No se pudo cargar pronóstico Open-Meteo: ${msg}`);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [climateActive, climateRefreshSeq, showToast]);

  return {
    dataset,
    loading,
    error,
  };
}
