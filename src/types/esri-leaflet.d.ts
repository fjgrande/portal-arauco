declare module 'esri-leaflet' {
  import * as L from 'leaflet';
  import type * as GeoJSON from 'geojson';

  export interface FeatureLayerOptions extends L.PathOptions {
    url: string;
    pane?: string;
    minZoom?: number;
    maxZoom?: number;
    simplifyFactor?: number;
    precision?: number;
    where?: string;
    fields?: string[];
    style?: (feature?: GeoJSON.Feature) => L.PathOptions;
    pointToLayer?: (feature: GeoJSON.Feature, latlng: L.LatLng) => L.Layer;
    onEachFeature?: (feature: GeoJSON.Feature, layer: L.Layer) => void;
  }

  export class FeatureLayer extends L.Layer {
    options: FeatureLayerOptions;
    eachFeature(
      fn: (
        layer: L.Layer & {
          feature?: GeoJSON.Feature;
          getBounds?: () => L.LatLngBounds;
          getLatLng?: () => L.LatLng;
        }
      ) => void,
      context?: unknown
    ): this;
    bindPopup(
      fn:
        | ((
            layer: L.Layer & {
              feature?: GeoJSON.Feature;
              getBounds?: () => L.LatLngBounds;
              getLatLng?: () => L.LatLng;
            }
          ) => L.Content)
        | L.Content,
      options?: L.PopupOptions
    ): this;
    getBounds(): L.LatLngBounds;
  }

  export function featureLayer(options: FeatureLayerOptions): FeatureLayer;

  export interface DynamicMapLayerOptions extends L.LayerOptions {
    url: string;
    layers?: number[];
    format?: string;
    f?: 'image' | 'html' | 'json';
    transparent?: boolean;
    opacity?: number;
    pane?: string;
  }

  export class DynamicMapLayer extends L.Layer {
    options: DynamicMapLayerOptions;
    setOpacity(opacity: number): this;
    getLayers(): number[];
    setLayers(layers: number[]): this;
  }

  export function dynamicMapLayer(options: DynamicMapLayerOptions): DynamicMapLayer;

  export interface IdentifyFeatures {
    on(map: L.Map): this;
    at(latlng: L.LatLngExpression): this;
    layers(layers: string): this;
    tolerance(pixels: number): this;
    returnGeometry(returnGeom: boolean): this;
    run(
      callback: (
        error: Error | null,
        featureCollection?: GeoJSON.FeatureCollection,
        rawResponse?: { results?: { layerName?: string; attributes?: Record<string, unknown> }[] }
      ) => void
    ): this;
  }

  export function identifyFeatures(options: { url: string }): IdentifyFeatures;
}

declare module 'shpjs' {
  import type { FeatureCollection } from 'geojson';
  export interface ShpFeatureCollection extends FeatureCollection {
    fileName?: string;
  }
  export default function shp(
    buffer: ArrayBuffer | string
  ): Promise<ShpFeatureCollection | ShpFeatureCollection[]>;
}
