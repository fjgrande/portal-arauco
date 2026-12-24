import type { BasemapDef } from '../types/gis';

const OSM_ATTR = '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

export const BASEMAPS: BasemapDef[] = [
  {
    id: 'osm',
    name: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    maxZoom: 19,
    attribution: OSM_ATTR,
    crossOrigin: 'anonymous',
  },
  {
    id: 'hot',
    name: 'OSM Humanitario',
    url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    maxZoom: 19,
    attribution: `${OSM_ATTR}, estilo HOT`,
    crossOrigin: 'anonymous',
  },
  {
    id: 'topo',
    name: 'OpenTopoMap',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    maxZoom: 17,
    attribution: `${OSM_ATTR}, SRTM | <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)`,
    crossOrigin: 'anonymous',
  },
  {
    id: 'blank',
    name: 'Sin mapa base',
    url: '',
    attribution: '',
    isBlank: true,
  },
];

export const DEFAULT_BASEMAP_ID = 'osm';
