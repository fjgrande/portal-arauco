export type ClimateVariableId = 'tmax' | 'tmin' | 'precip' | 'wind' | 'uv' | 'et0';

export interface ClimateStation {
  id: string;
  name: string;
  sector: string;
  lat: number;
  lon: number;
}

export interface ColorStop {
  value: number;
  color: [number, number, number]; // RGB
  hex: string;
  label?: string;
}

export interface ClimateVariableDef {
  id: ClimateVariableId;
  name: string;
  shortName: string;
  unit: string;
  icon: string;
  decimals: number;
  description: string;
  stops: ColorStop[];
}

/**
 * Localidades de referencia en la Comuna de Arauco y sectores costeros, rurales e insulares.
 */
export const CLIMATE_STATIONS: ClimateStation[] = [
  { id: 'arauco', name: 'Arauco', sector: 'Centro Urbano', lat: -37.2465, lon: -73.3175 },
  { id: 'laraquete', name: 'Laraquete', sector: 'Costa Norte', lat: -37.1658, lon: -73.1856 },
  { id: 'horcones', name: 'Horcones', sector: 'Borde Costero Norte', lat: -37.1935, lon: -73.2185 },
  { id: 'carampangue', name: 'Carampangue', sector: 'Valle Fluvial', lat: -37.2478, lon: -73.2681 },
  { id: 'ramadillas', name: 'Ramadillas', sector: 'Valle Interior / Nahuelbuta', lat: -37.3075, lon: -73.245 },
  { id: 'tubul', name: 'Tubul', sector: 'Humedal y Caleta', lat: -37.2289, lon: -73.4439 },
  { id: 'llico', name: 'Llico', sector: 'Caleta Costera', lat: -37.1936, lon: -73.5628 },
  { id: 'lavapie', name: 'Punta Lavapié', sector: 'Península Occidental', lat: -37.1478, lon: -73.5831 },
  { id: 'rumena', name: 'Rumena', sector: 'Costa Poniente', lat: -37.1753, lon: -73.6067 },
  { id: 'las_penas', name: 'Las Peñas', sector: 'Borde Costero Poniente', lat: -37.262, lon: -73.575 },
  { id: 'yani', name: 'Yani', sector: 'Humedal y Costa Sur', lat: -37.3756, lon: -73.6531 },
  { id: 'quiapo', name: 'Quiapo', sector: 'Sector Rural Sur', lat: -37.4385, lon: -73.585 },
  { id: 'santa_maria', name: 'Isla Sta. María', sector: 'Territorio Insular', lat: -37.0436, lon: -73.5169 },
];

export const CLIMATE_VARIABLES: ClimateVariableDef[] = [
  {
    id: 'tmax',
    name: 'Temperatura Máxima',
    shortName: 'Temp. Máx',
    unit: '°C',
    icon: '🌡️',
    decimals: 1,
    description: 'Temperatura máxima diaria del aire a 2 m (Open-Meteo).',
    stops: [
      { value: 8, color: [43, 131, 186], hex: '#2B83BA', label: '8°' },
      { value: 14, color: [116, 196, 118], hex: '#74C476', label: '14°' },
      { value: 20, color: [244, 211, 94], hex: '#F4D35E', label: '20°' },
      { value: 26, color: [238, 132, 52], hex: '#EE8434', label: '26°' },
      { value: 33, color: [201, 42, 42], hex: '#C92A2A', label: '33°+' },
    ],
  },
  {
    id: 'tmin',
    name: 'Temperatura Mínima',
    shortName: 'Temp. Mín',
    unit: '°C',
    icon: '❄️',
    decimals: 1,
    description: 'Temperatura mínima diaria del aire a 2 m (Open-Meteo).',
    stops: [
      { value: 0, color: [74, 35, 135], hex: '#4A2387', label: '0°' },
      { value: 5, color: [33, 113, 181], hex: '#2171B5', label: '5°' },
      { value: 10, color: [65, 182, 196], hex: '#41B6C4', label: '10°' },
      { value: 15, color: [127, 205, 187], hex: '#7FCDBB', label: '15°' },
      { value: 20, color: [237, 174, 73], hex: '#EDAE49', label: '20°' },
    ],
  },
  {
    id: 'precip',
    name: 'Precipitación Acumulada',
    shortName: 'Lluvia',
    unit: 'mm',
    icon: '🌧️',
    decimals: 1,
    description: 'Suma diaria de precipitación líquida prevista en milímetros.',
    stops: [
      { value: 0, color: [158, 180, 190], hex: '#9EB4BE', label: '0' },
      { value: 2, color: [107, 174, 214], hex: '#6BAED6', label: '2' },
      { value: 10, color: [33, 113, 181], hex: '#2171B5', label: '10' },
      { value: 25, color: [8, 69, 148], hex: '#084594', label: '25' },
      { value: 50, color: [106, 27, 154], hex: '#6A1B9A', label: '50+' },
    ],
  },
  {
    id: 'wind',
    name: 'Viento Máximo y Dirección',
    shortName: 'Viento',
    unit: 'km/h',
    icon: '💨',
    decimals: 0,
    description: 'Velocidad máxima sostenida del viento a 10 m y dirección dominante.',
    stops: [
      { value: 10, color: [61, 139, 90], hex: '#3D8B5A', label: '10' },
      { value: 25, color: [227, 167, 47], hex: '#E3A72F', label: '25' },
      { value: 45, color: [224, 109, 43], hex: '#E06D2B', label: '45' },
      { value: 65, color: [190, 38, 51], hex: '#BE2633', label: '65+' },
    ],
  },
  {
    id: 'uv',
    name: 'Índice UV Máximo',
    shortName: 'Índice UV',
    unit: 'UV',
    icon: '☀️',
    decimals: 1,
    description: 'Índice de radiación ultravioleta diaria máxima (escala OMS).',
    stops: [
      { value: 2, color: [61, 139, 90], hex: '#3D8B5A', label: '2 Bajo' },
      { value: 5, color: [227, 167, 47], hex: '#E3A72F', label: '5 Mod.' },
      { value: 7, color: [224, 109, 43], hex: '#E06D2B', label: '7 Alto' },
      { value: 10, color: [200, 45, 45], hex: '#C82D2D', label: '10 Muy alto' },
      { value: 12, color: [122, 46, 156], hex: '#7A2E9C', label: '11+ Ext.' },
    ],
  },
  {
    id: 'et0',
    name: 'Evapotranspiración FAO (ET0)',
    shortName: 'ET0 / Sequedad',
    unit: 'mm',
    icon: '🌾',
    decimals: 1,
    description: 'Evapotranspiración de referencia FAO Penman-Monteith (demanda hídrica / estrés).',
    stops: [
      { value: 1, color: [43, 131, 186], hex: '#2B83BA', label: '1' },
      { value: 2.5, color: [116, 196, 118], hex: '#74C476', label: '2.5' },
      { value: 4, color: [237, 174, 73], hex: '#EDAE49', label: '4' },
      { value: 6, color: [200, 85, 61], hex: '#C8553D', label: '6+' },
    ],
  },
];

export function getClimateVariableDef(id: ClimateVariableId): ClimateVariableDef {
  return CLIMATE_VARIABLES.find((v) => v.id === id) ?? CLIMATE_VARIABLES[0];
}

export function interpolateVariableRgb(
  varId: ClimateVariableId,
  value: number
): [number, number, number] {
  const def = getClimateVariableDef(varId);
  const stops = def.stops;
  if (value <= stops[0].value) return stops[0].color;
  if (value >= stops[stops.length - 1].value) return stops[stops.length - 1].color;

  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (value >= a.value && value <= b.value) {
      const t = (value - a.value) / (b.value - a.value || 1);
      return [
        Math.round(a.color[0] + (b.color[0] - a.color[0]) * t),
        Math.round(a.color[1] + (b.color[1] - a.color[1]) * t),
        Math.round(a.color[2] + (b.color[2] - a.color[2]) * t),
      ];
    }
  }
  return stops[0].color;
}

export function interpolateVariableHex(varId: ClimateVariableId, value: number): string {
  const [r, g, b] = interpolateVariableRgb(varId, value);
  return `rgb(${r}, ${g}, ${b})`;
}

export function wmoWeatherEmoji(code: number | undefined): string {
  if (code === undefined || code === null) return '⛅';
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code <= 49) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌦️';
  if (code <= 99) return '⛈️';
  return '⛅';
}
