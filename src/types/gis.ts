import type * as GeoJSON from 'geojson';

export type LayerKind = 'feature' | 'dynamic' | 'wms' | 'wfs' | 'geojson';
export type GeometryKind = 'pt' | 'ln' | 'poly';
export type LayerPriority = 1 | 2 | 3 | '—';
export type LayerStatusState = '' | 'loading' | 'ok' | 'warn' | 'error';

export interface LayerStyle {
  color: string;
  weight?: number;
  dashArray?: string;
  fillColor?: string;
  fillOpacity?: number;
  radius?: number;
}

export interface LayerDef {
  id: string;
  name: string;
  inst: string;
  kind: LayerKind;
  url: string;
  on?: boolean;
  opacity?: number;
  prio?: LayerPriority;
  geom?: GeometryKind;
  style?: LayerStyle;
  minZoom?: number;
  alt?: string;
  note?: string;
  icon?: string;
  bg?: string;
  caleta?: boolean;
  swatchShape?: 'square' | 'dual-atractivos';
  wmsLayers?: string;
  geojsonData?: GeoJSON.FeatureCollection;
  isCustom?: boolean;
  featureCount?: number;
  totalUnclippedCount?: number;
}

export interface LayerGroup {
  id: string;
  name: string;
  color: string;
  layers: LayerDef[];
}

export interface DownloadItem {
  name: string;
  inst: string;
  note: string;
  links: [label: string, url: string][];
  prio: LayerPriority;
}

export interface LegendEntry {
  label: string;
  swatchType: 'pt' | 'ln' | 'poly' | 'emoji' | 'image' | 'raster';
  color?: string;
  fillColor?: string;
  weight?: number;
  dashArray?: string;
  emoji?: string;
  bg?: string;
  imageUrl?: string;
}

export interface RuntimeLayerInfo {
  status: LayerStatusState;
  message?: string;
  mode?: string;
  isVector?: boolean;
  wmsUrl?: string;
  wmsNames?: string[];
  manualWmsPrompt?: boolean;
  legendItems?: LegendEntry[];
  arcLegendGroups?: {
    layerName: string;
    items: { label: string; dataUri: string }[];
  }[];
  corsWarning?: boolean;
}

export interface BasemapDef {
  id: string;
  name: string;
  url: string;
  attribution: string;
  maxZoom?: number;
  subdomains?: string;
  crossOrigin?: 'anonymous' | '';
  isBlank?: boolean;
}

export type AppMode = 'explore' | 'print';
export type SidebarTab = 'capas' | 'leyenda' | 'catalogo' | 'datos';
export type PaperSize = 'A4' | 'A3' | 'Letter' | 'Legal';
export type PaperOrientation = 'landscape' | 'portrait';

export interface PrintConfig {
  paperSize: PaperSize;
  orientation: PaperOrientation;
  dpi: 150 | 300;
  title: string;
  subtitle: string;
  author: string;
  date: string;
  crsLabel: string;
  logoLeftUrls: string[];
  logoRightUrls: string[];
  showTitleBlock: boolean;
  showLegend: boolean;
  showNorthArrow: boolean;
  showScaleBar: boolean;
  showInsetMap: boolean;
  showCoordinateGrid: boolean;
  showMetadataFooter: boolean;
  legendColumns: 1 | 2;
  insetTitle: string;
  insetCenter: [number, number];
  insetZoom: number;
  insetPosition: { x: number; y: number };
  insetSize: { width: number; height: number };
  customNotes: string;
}

export interface FeatureRecord {
  index: number;
  properties: Record<string, unknown>;
  lat: number;
  lng: number;
  bounds?: [[number, number], [number, number]];
}
