import { useCallback, useEffect, useMemo, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { PrintExportActions } from '../components/print/PrintSidebar';
import { buildMergedGroups, useGisStore } from '../store/useGisStore';
import { getSheetMetrics } from '../utils/paperSizes';

function slugify(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'lamina_arauco'
  );
}

export function usePrintExport(
  sheetRef: React.RefObject<HTMLDivElement>
): PrintExportActions {
  const [isExporting, setIsExporting] = useState(false);
  const [lastCorsFailure, setLastCorsFailure] = useState(false);

  const printConfig = useGisStore((s) => s.printConfig);
  const customLayers = useGisStore((s) => s.customLayers);
  const activeLayerIds = useGisStore((s) => s.activeLayerIds);
  const runtimeInfo = useGisStore((s) => s.runtimeInfo);
  const showToast = useGisStore((s) => s.showToast);

  const metrics = useMemo(
    () => getSheetMetrics(printConfig.paperSize, printConfig.orientation),
    [printConfig.paperSize, printConfig.orientation]
  );

  // Inyectar dinámicamente @page exacto para que window.print() respete tamaño y orientación reales
  useEffect(() => {
    const styleId = 'dynamic-gis-print-page';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
      @page {
        size: ${metrics.widthMm}mm ${metrics.heightMm}mm;
        margin: 0mm;
      }
      @media print {
        html, body {
          width: ${metrics.widthMm}mm !important;
          height: ${metrics.heightMm}mm !important;
          margin: 0 !important;
          padding: 0 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    `;
  }, [metrics.widthMm, metrics.heightMm]);

  // Detectar capas raster activas cuyos servidores bloquean CORS en canvas
  const corsBlockedLayerNames = useMemo(() => {
    const groups = buildMergedGroups(customLayers);
    const names: string[] = [];
    groups.forEach((g) => {
      g.layers.forEach((l) => {
        if (!activeLayerIds.includes(l.id)) return;
        const rt = runtimeInfo[l.id];
        if (rt?.corsWarning && rt.isVector === false) {
          names.push(l.name);
        }
      });
    });
    return names;
  }, [customLayers, activeLayerIds, runtimeInfo]);

  const captureSheetCanvas = useCallback(async (): Promise<HTMLCanvasElement | null> => {
    const el = sheetRef.current;
    if (!el) {
      showToast('Abre «Preparar impresión» antes de exportar.');
      return null;
    }

    // Escala según DPI solicitado (limitando tamaño máximo de canvas a ~5000px para estabilidad en A3)
    const desiredScale = printConfig.dpi === 300 ? 300 / 96 : 150 / 96;
    const maxSafeScale = Math.min(desiredScale, 4800 / Math.max(metrics.widthPx, metrics.heightPx));
    const renderScale = Math.max(1.5, Number(maxSafeScale.toFixed(2)));

    const canvas = await html2canvas(el, {
      scale: renderScale,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#FFFFFF',
      logging: false,
      width: metrics.widthPx,
      height: metrics.heightPx,
      windowWidth: metrics.widthPx + 100,
      windowHeight: metrics.heightPx + 100,
      onclone: (_clonedDoc, clonedSheet) => {
        // Asegurar que ningún contenedor padre clonado aplique transform: scale(...) de vista previa
        let parent = clonedSheet.parentElement;
        while (parent && parent !== _clonedDoc.body) {
          parent.style.transform = 'none';
          parent = parent.parentElement;
        }
      },
    });

    // Probar lectura de píxeles para confirmar que el canvas no quedó contaminado por CORS
    canvas.toDataURL('image/png', 0.1);
    return canvas;
  }, [sheetRef, printConfig.dpi, metrics.widthPx, metrics.heightPx, showToast]);

  const onExportPng = useCallback(async () => {
    setIsExporting(true);
    setLastCorsFailure(false);
    try {
      showToast(`Renderizando lámina PNG (${printConfig.dpi} DPI)…`, 6000);
      const canvas = await captureSheetCanvas();
      if (!canvas) return;

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${slugify(printConfig.title)}_${printConfig.paperSize}_${printConfig.dpi}dpi.png`;
      a.click();

      if (corsBlockedLayerNames.length > 0) {
        showToast(
          `PNG descargado. Nota: ${corsBlockedLayerNames.length} capa(s) WMS sin CORS pueden omitirse; usa «Imprimir como PDF del navegador» para incluirlas.`,
          7500
        );
      } else {
        showToast('Lámina PNG descargada correctamente.');
      }
    } catch {
      setLastCorsFailure(true);
      showToast(
        'Un servicio WMS/MapServer externo bloqueó el canvas por CORS. Usa «Imprimir como PDF del navegador».',
        8000
      );
    } finally {
      setIsExporting(false);
    }
  }, [
    captureSheetCanvas,
    corsBlockedLayerNames.length,
    printConfig.dpi,
    printConfig.paperSize,
    printConfig.title,
    showToast,
  ]);

  const onExportPdf = useCallback(async () => {
    setIsExporting(true);
    setLastCorsFailure(false);
    try {
      showToast(`Generando documento PDF (${printConfig.paperSize})…`, 6000);
      const canvas = await captureSheetCanvas();
      if (!canvas) return;

      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      const pdf = new jsPDF({
        orientation: printConfig.orientation === 'landscape' ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [metrics.widthMm, metrics.heightMm],
        compress: true,
      });

      pdf.addImage(imgData, 'JPEG', 0, 0, metrics.widthMm, metrics.heightMm, undefined, 'FAST');
      pdf.save(`${slugify(printConfig.title)}_${printConfig.paperSize}.pdf`);

      if (corsBlockedLayerNames.length > 0) {
        showToast(
          `PDF descargado. Si alguna capa WMS sin CORS no aparece, usa «Imprimir como PDF del navegador».`,
          7500
        );
      } else {
        showToast('Documento PDF descargado correctamente.');
      }
    } catch {
      setLastCorsFailure(true);
      showToast(
        'Un servicio WMS/MapServer externo bloqueó la exportación directa por CORS. Usa «Imprimir como PDF del navegador».',
        8000
      );
    } finally {
      setIsExporting(false);
    }
  }, [
    captureSheetCanvas,
    corsBlockedLayerNames.length,
    metrics.heightMm,
    metrics.widthMm,
    printConfig.orientation,
    printConfig.paperSize,
    printConfig.title,
    showToast,
  ]);

  const onNativeBrowserPrint = useCallback(() => {
    showToast(
      `Abriendo diálogo de impresión (${printConfig.paperSize} ${
        printConfig.orientation === 'landscape' ? 'Horizontal' : 'Vertical'
      }). Elige «Guardar como PDF».`,
      5500
    );
    setTimeout(() => {
      window.print();
    }, 120);
  }, [printConfig.orientation, printConfig.paperSize, showToast]);

  return {
    isExporting,
    corsBlockedLayerNames,
    lastCorsFailure,
    onExportPng,
    onExportPdf,
    onNativeBrowserPrint,
  };
}
