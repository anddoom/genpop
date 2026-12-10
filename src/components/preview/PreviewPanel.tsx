import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Eye, ZoomIn, ZoomOut } from 'lucide-react';
import type { POPDocument } from '../../types/pop';
import { PrintShell } from './PrintShell';
import { ClassicInstitutionalLayout } from './layouts/ClassicInstitutionalLayout';
import { ModernCardsLayout } from './layouts/ModernCardsLayout';

interface PreviewPanelProps {
  document: POPDocument;
}

const MIN_ZOOM_PCT = 50;
const MAX_ZOOM_PCT = 200;
const ZOOM_STEP_PCT = 5;

export function PreviewPanel({ document }: PreviewPanelProps) {
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [sheetHeight, setSheetHeight] = useState<number>(1123);

  const zoom = zoomPercent / 100;

  useEffect(() => {
    const el = sheetRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.height > 0) {
          setSheetHeight(entry.contentRect.height);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [document]);

  const clampZoomPercent = (value: number) =>
    Math.min(MAX_ZOOM_PCT, Math.max(MIN_ZOOM_PCT, Math.round(value)));

  const renderLayout = () => {
    switch (document.layoutId) {
      case 'modern-cards':
        return <ModernCardsLayout document={document} />;
      case 'classic-institutional':
      default:
        return <ClassicInstitutionalLayout document={document} />;
    }
  };

  const sliderVars = {
    '--min': MIN_ZOOM_PCT,
    '--max': MAX_ZOOM_PCT,
    '--step': ZOOM_STEP_PCT,
    '--value': zoomPercent,
    '--text-value': JSON.stringify(String(zoomPercent)),
    '--suffix': '"%"',
  } as CSSProperties;

  return (
    <div className="print-reset flex h-full flex-col bg-slate-200/80 dark:bg-slate-950">
      {/* Barra superior com Preview + slider Estilo 3 — Flat Anel (.flat) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/80 bg-slate-100 px-4 pt-8 pb-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 shadow-xs dark:border-slate-700 dark:bg-slate-800">
          <Eye className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
          <span className="text-xs font-semibold tracking-wide text-slate-800 dark:text-slate-100">
            Preview
          </span>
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

      {/* Área rolável da folha A4 */}
      <div className="print-reset panel-scroll flex-1 overflow-auto p-4 sm:p-6">
        <div
          className="print-reset mx-auto"
          style={{
            width: `calc(210mm * ${zoom})`,
            height: `${Math.ceil(sheetHeight * zoom)}px`,
          }}
        >
          <div
            ref={sheetRef}
            className="print-reset"
            style={{
              width: '210mm',
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
          >
            <PrintShell document={document}>{renderLayout()}</PrintShell>
          </div>
        </div>
      </div>
    </div>
  );
}
