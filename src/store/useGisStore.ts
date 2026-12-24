import { create } from 'zustand';
import { DEFAULT_BASEMAP_ID } from '../config/basemaps';
import type { ClimateVariableId } from '../config/climateStations';
import { ARAUCO_URBAN, GROUPS, HOME } from '../config/layers';
import { DEFAULT_LEFT_LOGO_URLS, DEFAULT_RIGHT_LOGO_URLS } from '../config/logos';
import type {
  AppMode,
  LayerDef,
  LayerGroup,
  PrintConfig,
  RuntimeLayerInfo,
  SidebarTab,
} from '../types/gis';

export interface CustomLayerEntry {
  groupId: string;
  layer: LayerDef;
}

export interface FlyToRequest {
  center?: [number, number];
  zoom?: number;
  bounds?: [[number, number], [number, number]];
  maxZoom?: number;
  seq: number;
}

const initialActiveIds: string[] = [];
const initialOpacities: Record<string, number> = {};

GROUPS.forEach((g) => {
  g.layers.forEach((l) => {
    initialOpacities[l.id] = l.opacity ?? 1;
  });
});

const todayStr = new Date().toLocaleDateString('es-CL', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const initialPrintConfig: PrintConfig = {
  paperSize: 'A4',
  orientation: 'landscape',
  dpi: 300,
  title: 'Carta Turística y Patrimonial · Comuna de Arauco',
  subtitle: 'Región del Biobío, Chile · Síntesis de servicios e infraestructura territorial',
  author: 'Equipo SIG · Geoportal Comunal de Arauco',
  date: todayStr,
  crsLabel: 'WGS 84 / Pseudo-Mercator (EPSG:3857) · Coordenadas Geográficas (EPSG:4326)',
  logoLeftUrls: DEFAULT_LEFT_LOGO_URLS,
  logoRightUrls: DEFAULT_RIGHT_LOGO_URLS,
  showTitleBlock: true,
  showLegend: true,
  showNorthArrow: true,
  showScaleBar: true,
  showInsetMap: true,
  showCoordinateGrid: true,
  showMetadataFooter: true,
  legendColumns: 1,
  insetTitle: 'Detalle Urbano · Ciudad de Arauco',
  insetCenter: ARAUCO_URBAN.center,
  insetZoom: ARAUCO_URBAN.zoom,
  insetPosition: { x: 12, y: 12 },
  insetSize: { width: 235, height: 175 },
  customNotes: 'Cartografía elaborada a partir de servicios interoperables IDE Chile, MOP, SENAPRED y OpenStreetMap.',
};

interface GisStoreState {
  mode: AppMode;
  activeTab: SidebarTab;
  mobileMenuOpen: boolean;
  addLayerModalOpen: boolean;
  customLayers: CustomLayerEntry[];
  activeLayerIds: string[];
  layerOpacities: Record<string, number>;
  layerLabels: Record<string, boolean>;
  labelMinZoom: number;
  labelOffsets: Record<string, [number, number]>;
  manualWmsOverrides: Record<string, string>;
  runtimeInfo: Record<string, RuntimeLayerInfo>;
  basemapId: string;
  mapCenter: [number, number];
  mapZoom: number;
  araucoBounds: [[number, number], [number, number]] | null;
  flyToRequest: FlyToRequest | null;
  identifyEnabled: boolean;
  attributeTableOpen: boolean;
  attributeTableLayerId: string | null;
  toastMessage: string | null;
  printConfig: PrintConfig;

  // Estado del Módulo Climático / Pronóstico
  climateActive: boolean;
  climateVariable: ClimateVariableId;
  climateDayIndex: number;
  climateShowGrid: boolean;
  climateShowLabels: boolean;
  climateRefreshSeq: number;

  setMode: (mode: AppMode) => void;
  clearAllLayers: () => void;
  setClimateActive: (active: boolean) => void;
  setClimateVariable: (variable: ClimateVariableId) => void;
  setClimateDayIndex: (dayIndex: number) => void;
  setClimateShowGrid: (show: boolean) => void;
  setClimateShowLabels: (show: boolean) => void;
  triggerClimateRefresh: () => void;
  setActiveTab: (tab: SidebarTab) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setAddLayerModalOpen: (open: boolean) => void;
  toggleLayer: (id: string, force?: boolean) => void;
  setLayerOpacity: (id: string, opacity: number) => void;
  toggleLayerLabels: (id: string, force?: boolean) => void;
  setLabelMinZoom: (minZoom: number) => void;
  setLabelOffset: (featureKey: string, offset: [number, number]) => void;
  resetLayerLabelOffsets: (layerId: string) => void;
  setManualWmsOverride: (id: string, layersParam: string) => void;
  updateRuntimeInfo: (id: string, patch: Partial<RuntimeLayerInfo>) => void;
  addCustomLayer: (groupId: string, layer: LayerDef) => void;
  removeCustomLayer: (layerId: string) => void;
  setBasemapId: (id: string) => void;
  setMapView: (center: [number, number], zoom: number) => void;
  setAraucoBounds: (bounds: [[number, number], [number, number]]) => void;
  requestFlyTo: (req: Omit<FlyToRequest, 'seq'>) => void;
  flyToHome: () => void;
  setIdentifyEnabled: (enabled: boolean) => void;
  openAttributeTable: (layerId?: string) => void;
  closeAttributeTable: () => void;
  setAttributeTableLayerId: (layerId: string) => void;
  showToast: (msg: string, ms?: number) => void;
  updatePrintConfig: (patch: Partial<PrintConfig>) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useGisStore = create<GisStoreState>((set, get) => ({
  mode: 'explore',
  activeTab: 'capas',
  mobileMenuOpen: false,
  addLayerModalOpen: false,
  customLayers: [],
  activeLayerIds: initialActiveIds,
  layerOpacities: initialOpacities,
  layerLabels: {},
  labelMinZoom: 12,
  labelOffsets: {},
  manualWmsOverrides: {},
  runtimeInfo: {},
  basemapId: DEFAULT_BASEMAP_ID,
  mapCenter: HOME.center,
  mapZoom: HOME.zoom,
  araucoBounds: null,
  flyToRequest: null,
  identifyEnabled: true,
  attributeTableOpen: false,
  attributeTableLayerId: null,
  toastMessage: null,
  printConfig: initialPrintConfig,

  climateActive: false,
  climateVariable: 'tmax',
  climateDayIndex: 0,
  climateShowGrid: true,
  climateShowLabels: true,
  climateRefreshSeq: 0,

  setMode: (mode) => set({ mode, mobileMenuOpen: false }),
  clearAllLayers: () => set({ activeLayerIds: [], runtimeInfo: {} }),
  setClimateActive: (climateActive) => set({ climateActive }),
  setClimateVariable: (climateVariable) => set({ climateVariable, climateActive: true }),
  setClimateDayIndex: (climateDayIndex) => set({ climateDayIndex }),
  setClimateShowGrid: (climateShowGrid) => set({ climateShowGrid }),
  setClimateShowLabels: (climateShowLabels) => set({ climateShowLabels }),
  triggerClimateRefresh: () =>
    set((state) => ({ climateRefreshSeq: state.climateRefreshSeq + 1 })),
  setActiveTab: (activeTab) => set({ activeTab }),
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
  setAddLayerModalOpen: (addLayerModalOpen) => set({ addLayerModalOpen }),

  toggleLayer: (id, force) =>
    set((state) => {
      const currentlyOn = state.activeLayerIds.includes(id);
      const nextOn = force !== undefined ? force : !currentlyOn;
      if (nextOn === currentlyOn) return state;
      const activeLayerIds = nextOn
        ? [...state.activeLayerIds, id]
        : state.activeLayerIds.filter((x) => x !== id);
      const nextRuntime = { ...state.runtimeInfo };
      if (!nextOn && nextRuntime[id]) {
        nextRuntime[id] = { ...nextRuntime[id], status: '', message: undefined };
      }
      return { activeLayerIds, runtimeInfo: nextRuntime };
    }),

  setLayerOpacity: (id, opacity) =>
    set((state) => ({
      layerOpacities: { ...state.layerOpacities, [id]: opacity },
    })),

  toggleLayerLabels: (id, force) =>
    set((state) => {
      const current = Boolean(state.layerLabels[id]);
      const next = force !== undefined ? force : !current;
      return {
        layerLabels: { ...state.layerLabels, [id]: next },
      };
    }),

  setLabelMinZoom: (labelMinZoom) => set({ labelMinZoom }),

  setLabelOffset: (featureKey, offset) =>
    set((state) => ({
      labelOffsets: { ...state.labelOffsets, [featureKey]: offset },
    })),

  resetLayerLabelOffsets: (layerId) =>
    set((state) => {
      const prefix = `${layerId}::`;
      const next: Record<string, [number, number]> = {};
      for (const [k, v] of Object.entries(state.labelOffsets)) {
        if (!k.startsWith(prefix)) {
          next[k] = v;
        }
      }
      return { labelOffsets: next };
    }),

  setManualWmsOverride: (id, layersParam) =>
    set((state) => ({
      manualWmsOverrides: { ...state.manualWmsOverrides, [id]: layersParam },
    })),

  updateRuntimeInfo: (id, patch) =>
    set((state) => ({
      runtimeInfo: {
        ...state.runtimeInfo,
        [id]: { ...(state.runtimeInfo[id] ?? { status: '' }), ...patch },
      },
    })),

  addCustomLayer: (groupId, layer) =>
    set((state) => ({
      customLayers: [...state.customLayers, { groupId, layer }],
      activeLayerIds: state.activeLayerIds.includes(layer.id)
        ? state.activeLayerIds
        : [...state.activeLayerIds, layer.id],
      layerOpacities: { ...state.layerOpacities, [layer.id]: layer.opacity ?? 1 },
    })),

  removeCustomLayer: (layerId) =>
    set((state) => {
      const nextRuntime = { ...state.runtimeInfo };
      delete nextRuntime[layerId];
      return {
        customLayers: state.customLayers.filter((c) => c.layer.id !== layerId),
        activeLayerIds: state.activeLayerIds.filter((id) => id !== layerId),
        runtimeInfo: nextRuntime,
      };
    }),

  setBasemapId: (basemapId) => set({ basemapId }),

  setMapView: (mapCenter, mapZoom) => set({ mapCenter, mapZoom }),

  setAraucoBounds: (araucoBounds) => set({ araucoBounds }),

  requestFlyTo: (req) =>
    set((state) => ({
      flyToRequest: { ...req, seq: (state.flyToRequest?.seq ?? 0) + 1 },
    })),

  flyToHome: () => {
    const { araucoBounds, requestFlyTo } = get();
    if (araucoBounds) {
      requestFlyTo({ bounds: araucoBounds, maxZoom: 14 });
    } else {
      requestFlyTo({ center: HOME.center, zoom: HOME.zoom });
    }
  },

  setIdentifyEnabled: (identifyEnabled) => set({ identifyEnabled }),

  openAttributeTable: (layerId) =>
    set((state) => {
      const nextActive =
        layerId && !state.activeLayerIds.includes(layerId)
          ? [...state.activeLayerIds, layerId]
          : state.activeLayerIds;
      return {
        activeLayerIds: nextActive,
        attributeTableOpen: true,
        attributeTableLayerId: layerId ?? state.attributeTableLayerId,
      };
    }),

  closeAttributeTable: () => set({ attributeTableOpen: false }),

  setAttributeTableLayerId: (attributeTableLayerId) => set({ attributeTableLayerId }),

  showToast: (msg, ms = 3800) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: msg });
    toastTimer = setTimeout(() => {
      set({ toastMessage: null });
    }, ms);
  },

  updatePrintConfig: (patch) =>
    set((state) => ({
      printConfig: { ...state.printConfig, ...patch },
    })),
}));

/**
 * Construye dinámicamente el catálogo unificado de grupos combinando
 * `src/config/layers.ts` (GROUPS) con cualquier capa personalizada o archivo local subido.
 */
export function buildMergedGroups(customLayers: CustomLayerEntry[]): LayerGroup[] {
  const merged: LayerGroup[] = GROUPS.map((g) => ({
    ...g,
    layers: [
      ...g.layers,
      ...customLayers.filter((c) => c.groupId === g.id).map((c) => c.layer),
    ],
  }));

  const extraCustom = customLayers.filter((c) => c.groupId === 'custom').map((c) => c.layer);
  if (extraCustom.length > 0) {
    merged.unshift({
      id: 'custom',
      name: 'Capas personalizadas y locales',
      color: '#D1495B',
      layers: extraCustom,
    });
  }

  return merged;
}
