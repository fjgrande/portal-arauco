# Geoportal y Compositor Cartográfico de Arauco

Aplicación Web GIS modular estilo **"Mini-QGIS / Compositor de Mapas para Impresión"** construida con **Vite + React 18 + TypeScript (strict) + Leaflet + esri-leaflet + Zustand**, lista para desplegar en **Netlify**.

Incluye dos espacios de trabajo sincronizados:
1. **Área de trabajo:** Árbol de capas temáticas (ArcGIS Feature/Dynamic, OGC WMS, OGC WFS, catastro comunal de atractivos Arauco y archivos locales `.zip` Shapefile / `.geojson` / `.kml`), módulo de pronóstico climático (Open-Meteo), consulta al clic (*Identify* / *GetFeatureInfo*), tabla de atributos con filtro espacial y exportación CSV, catálogo priorizado y plantillas rápidas.
2. **Preparar impresión (Compositor de Lámina):** Lienzo de papel a escala real (**A4, A3, Carta, Oficio** en orientación horizontal o vertical) con widgets cartográficos reutilizables (`TitleBlock`, `LegendWidget`, `NorthArrow`, `ScaleBarWidget`, `InsetMapWidget`, `CoordinateGrid`, `MetadataFooter`) y exportación directa a **PNG (150/300 DPI)**, **PDF (`jsPDF`)** y fallback nativo **`@media print` / `@page`** para servidores WMS sin CORS.

---

## Ejecución local y despliegue en Netlify

```bash
npm install
npm run dev      # Servidor de desarrollo Vite
npm run build    # Verificación TypeScript (tsc -b) + build de producción en dist/
```

El repositorio incluye `netlify.toml` preconfigurado con `command = "npm run build"` y `publish = "dist"`. Basta conectar el repositorio o arrastrar la carpeta `dist/` a Netlify.

---

## Agregar una nueva capa permanente en 1 paso (`src/config/layers.ts`)

Toda la aplicación (árbol de capas, catálogo, tabla de atributos, leyenda automática del compositor y fuentes cartográficas del pie de lámina) se genera dinámicamente desde `GROUPS` en `src/config/layers.ts`.

Para añadir una capa permanente nueva, **pega esta plantilla de 5 líneas** dentro de `layers: [...]` del grupo deseado en `src/config/layers.ts`:

```ts
{ id: 'mi_capa', name: 'Nombre visible de la capa', inst: 'Institución / Fuente',
  kind: 'feature', // 'feature' | 'dynamic' | 'wms' | 'wfs'
  url: 'https://servidor.gob.cl/arcgis/rest/services/Carpeta/Servicio/MapServer/0',
  geom: 'pt', style: { color: '#1F5F7A', radius: 6, weight: 2, fillColor: '#1F5F7A', fillOpacity: 0.25 },
  prio: 1, on: false, note: 'Descripción técnica para la ficha.' },
```

*(También puedes agregar servicios URL o archivos `.zip` Shapefile, `.geojson` y `.kml` directamente desde la interfaz usando el botón **«+ Agregar capa personalizada»** sin tocar código).*

---

## Adaptar el Geoportal a otra comuna

Edita únicamente las constantes de encuadre al inicio de `src/config/layers.ts`:

1. **`AREA`**: `[minLon, minLat, maxLon, maxLat]` — rectángulo envolvente usado por consultas WFS y recorte automático de Shapefiles locales.
2. **`HOME`**: `{ center: [lat, lon], zoom: 11 }` — vista inicial del mapa principal.
3. **`ARAUCO_URBAN`**: `{ center: [lat, lon], zoom: 14 }` — vista inicial del mapa secundario (*Inset*).
4. *(Opcional)* Si deseas consultar lugares OpenStreetMap de la nueva comuna por nombre administrativo, actualiza `"Arauco"` en `osmQuery` dentro de `src/utils/overpass.ts` (o deja que use automáticamente el rectángulo `AREA`).
