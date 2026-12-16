import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Eye, Loader2, ZoomIn, ZoomOut } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { generatePOPPdfBlob } from '../../pdf/renderPdf';
import type { POPDocument } from '../../types/pop';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PreviewPanelProps {
  document: POPDocument;
}

const MIN_ZOOM_PCT = 50;
const MAX_ZOOM_PCT = 200;
const ZOOM_STEP_PCT = 5;
const A4_BASE_WIDTH_PX = 794; // 210mm @ 96dpi

interface RenderedPageCanvasProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  zoom: number;
}

function RenderedPageCanvas({
  pdfDoc,
  pageNumber,
  zoom,
}: RenderedPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    async function renderPage() {
      const page = await pdfDoc.getPage(pageNumber);
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const context = canvas.getContext('2d');
      if (!context) return;

      // Renderiza em alta definição (2x A4) para manter nitidez até 200% de zoom
      const baseViewport = page.getViewport({ scale: 1 });
      const targetRenderWidth = A4_BASE_WIDTH_PX * 2;
      const renderScale = targetRenderWidth / baseViewport.width;
      const viewport = page.getViewport({ scale: renderScale });

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);

      renderTask = page.render({
        canvas,
        canvasContext: context,
        viewport,
      });

      await renderTask.promise;
    }

    renderPage().catch(() => {
      // Ignora cancelamentos de render durante digitação rápida
    });

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNumber]);

  return (
    <div
      className="mx-auto bg-white shadow-lg ring-1 ring-slate-900/10 overflow-hidden"
      style={{
        width: `${Math.round(A4_BASE_WIDTH_PX * zoom)}px`,
        aspectRatio: '210 / 297',
      }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label={`Página ${pageNumber} do POP em A4`}
      />
    </div>
  );
}

export function PreviewPanel({ document }: PreviewPanelProps) {
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const loadingTaskRef = useRef<pdfjsLib.PDFDocumentLoadingTask | null>(null);
  const [numPages, setNumPages] = useState<number>(1);
  const [isRendering, setIsRendering] = useState<boolean>(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  const zoom = zoomPercent / 100;

  useEffect(() => {
    let cancelled = false;
    let currentTask: pdfjsLib.PDFDocumentLoadingTask | null = null;

    const timer = window.setTimeout(async () => {
      setIsRendering(true);
      setRenderError(null);
      try {
        const blob = await generatePOPPdfBlob(document);
        if (cancelled) return;

        const buffer = await blob.arrayBuffer();
        if (cancelled) return;

        currentTask = pdfjsLib.getDocument({ data: buffer });
        const loadedDoc = await currentTask.promise;
        if (cancelled) {
          void currentTask.destroy();
          return;
        }

        const previousTask = loadingTaskRef.current;
        loadingTaskRef.current = currentTask;
        setNumPages(loadedDoc.numPages);
        setPdfDoc(loadedDoc);
        if (previousTask && previousTask !== currentTask) {
          void previousTask.destroy();
        }
      } catch {
        if (!cancelled) {
          setRenderError('Não foi possível renderizar o preview PDF.');
        }
      } finally {
        if (!cancelled) {
          setIsRendering(false);
        }
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (currentTask && currentTask !== loadingTaskRef.current) {
        void currentTask.destroy();
      }
    };
  }, [document]);

  useEffect(() => {
    return () => {
      if (loadingTaskRef.current) {
        void loadingTaskRef.current.destroy();
        loadingTaskRef.current = null;
      }
    };
  }, []);

  const clampZoomPercent = (value: number) =>
    Math.min(MAX_ZOOM_PCT, Math.max(MIN_ZOOM_PCT, Math.round(value)));

  const sliderVars = {
    '--min': MIN_ZOOM_PCT,
    '--max': MAX_ZOOM_PCT,
    '--step': ZOOM_STEP_PCT,
    '--value': zoomPercent,
    '--text-value': JSON.stringify(String(zoomPercent)),
    '--suffix': '"%"',
  } as CSSProperties;

  return (
    <div className="flex h-full flex-col bg-slate-200/80 dark:bg-slate-950">
      {/* Barra superior com Preview + slider Estilo 3 — Flat Anel (.flat) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/80 bg-slate-100 px-4 pt-8 pb-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 shadow-xs dark:border-slate-700 dark:bg-slate-800">
            <Eye className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            <span className="text-xs font-semibold tracking-wide text-slate-800 dark:text-slate-100">
              Preview
            </span>
          </div>
          <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {numPages} {numPages === 1 ? 'página' : 'páginas'}
          </span>
          {isRendering && (
            <Loader2
              className="h-3.5 w-3.5 animate-spin text-slate-500 dark:text-slate-400"
              aria-label="Atualizando PDF"
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={zoomPercent <= MIN_ZOOM_PCT}
            onClick={() => setZoomPercent((z) => clampZoomPercent(z - 10))}
            className="shrink-0 rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            title="Reduzir zoom"
            aria-label="Reduzir zoom"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          <div className="range-slider flat" style={sliderVars}>
            <input
              type="range"
              min={MIN_ZOOM_PCT}
              max={MAX_ZOOM_PCT}
              step={ZOOM_STEP_PCT}
              value={zoomPercent}
              onChange={(e) =>
                setZoomPercent(clampZoomPercent(Number(e.target.value)))
              }
              aria-label="Ajustar zoom da folha A4"
            />
            <output />
            <div className="range-slider__progress" />
          </div>

          <button
            type="button"
            disabled={zoomPercent >= MAX_ZOOM_PCT}
            onClick={() => setZoomPercent((z) => clampZoomPercent(z + 10))}
            className="shrink-0 rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            title="Aumentar zoom"
            aria-label="Aumentar zoom"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setZoomPercent(100)}
            title="Redefinir zoom para 100%"
            className="shrink-0 min-w-[46px] rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-center text-xs font-mono font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            {zoomPercent}%
          </button>
        </div>
      </div>

      {/* Área rolável com páginas A4 reais do PDF */}
      <div className="panel-scroll flex-1 overflow-auto p-4 sm:p-6">
        {renderError ? (
          <div className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 p-4 text-center text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
            {renderError}
          </div>
        ) : !pdfDoc ? (
          <div className="flex h-64 items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Gerando páginas A4...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
              <div key={`${pageNum}-${numPages}`} className="space-y-1.5">
                <RenderedPageCanvas
                  pdfDoc={pdfDoc}
                  pageNumber={pageNum}
                  zoom={zoom}
                />
                <p className="text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Página {pageNum} de {numPages}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
