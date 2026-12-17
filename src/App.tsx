import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { EditorPanel } from './components/editor/EditorPanel';
import { LibraryDrawer } from './components/layout/LibraryDrawer';
import { TemplateModal } from './components/layout/TemplateModal';
import {
  TopToolbar,
  type WorkspaceViewMode,
} from './components/layout/TopToolbar';
import { PreviewPanel } from './components/preview/PreviewPanel';
import { useAppTheme } from './hooks/useAppTheme';
import { usePOPLibrary } from './hooks/usePOPLibrary';
import { downloadPOPAsPdf } from './pdf/renderPdf';
import type { POPDocument } from './types/pop';
import { downloadPOPAsJson, parsePOPFromJson } from './utils/jsonFile';
import { decodeDocumentFromHash } from './utils/urlShare';

const SPLIT_STORAGE_KEY = 'GenPoP:splitRatio';
const MIN_SPLIT_PCT = 28;
const MAX_SPLIT_PCT = 72;

function loadInitialSplitRatio(): number {
  try {
    const raw = window.localStorage.getItem(SPLIT_STORAGE_KEY);
    const parsed = Number(raw);
    if (!Number.isNaN(parsed) && parsed >= MIN_SPLIT_PCT && parsed <= MAX_SPLIT_PCT) {
      return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return 50;
}

interface ToastBanner {
  type: 'success' | 'error';
  message: string;
}

export function App() {
  const {
    library,
    activeDocument,
    customTemplates,
    storageWarning,
    lastSavedAt,
    updateActiveDocument,
    selectDocument,
    createFromTemplate,
    createFromCustomTemplate,
    saveCurrentAsTemplate,
    deleteCustomTemplate,
    importDocument,
    duplicateDocument,
    deleteDocument,
  } = usePOPLibrary();

  const { theme, toggleTheme } = useAppTheme();

  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('split');
  const [splitRatio, setSplitRatio] = useState<number>(() => loadInitialSplitRatio());
  const [isResizing, setIsResizing] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateSaveMode, setTemplateSaveMode] = useState(false);
  const [libraryDrawerOpen, setLibraryDrawerOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toast, setToast] = useState<ToastBanner | null>(null);
  const hashHandledRef = useRef(false);

  const showToast = (type: ToastBanner['type'], message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 4500);
  };

  useEffect(() => {
    if (hashHandledRef.current) return;
    hashHandledRef.current = true;
    const decoded = decodeDocumentFromHash(window.location.hash);
    if (!decoded) return;

    importDocument(decoded.document);
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );
    setToast({
      type: 'success',
      message: `Documento "${decoded.document.title || decoded.document.code || 'GenPoP'}" carregado via link.`,
    });

    if (decoded.autoExportPdf) {
      void downloadPOPAsPdf(decoded.document).catch(() => {
        setToast({
          type: 'error',
          message: 'Não foi possível exportar o PDF automaticamente.',
        });
      });
    }
  }, [importDocument]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SPLIT_STORAGE_KEY, String(splitRatio));
    } catch {
      // Ignore storage access errors
    }
  }, [splitRatio]);

  useEffect(() => {
    if (!isResizing) return;

    const handlePointerMove = (e: PointerEvent) => {
      const container = mainRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(MAX_SPLIT_PCT, Math.max(MIN_SPLIT_PCT, Math.round(pct * 10) / 10));
      setSplitRatio(clamped);
    };

    const handlePointerUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isResizing]);

  const handlePatchDocument = (patch: Partial<POPDocument>) => {
    updateActiveDocument((prev) => ({ ...prev, ...patch }));
  };

  const handleExportJson = () => {
    downloadPOPAsJson(activeDocument);
    showToast(
      'success',
      `Backup salvo localmente (${activeDocument.code || 'POP'}).`
    );
  };

  const handleImportJsonFile = async (file: File) => {
    try {
      const content = await file.text();
      const parsed = parsePOPFromJson(content);
      if (!parsed.ok) {
        showToast('error', parsed.error);
        return;
      }
      importDocument(parsed.document);
      showToast(
        'success',
        `POP "${parsed.document.code || parsed.document.title}" importado com sucesso.`
      );
    } catch {
      showToast('error', 'Não foi possível ler o arquivo selecionado.');
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      await downloadPOPAsPdf(activeDocument);
      showToast(
        'success',
        `PDF "${activeDocument.code || 'POP'}" gerado com sucesso.`
      );
    } catch {
      showToast('error', 'Não foi possível gerar o arquivo PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div
      className={`print-reset flex h-screen flex-col overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors ${
        isResizing ? 'select-none cursor-col-resize' : ''
      }`}
    >
      <TopToolbar
        activeDocument={activeDocument}
        totalDocuments={library.documents.length}
        viewMode={viewMode}
        theme={theme}
        isExportingPdf={isExportingPdf}
        lastSavedAt={lastSavedAt}
        onChangeViewMode={setViewMode}
        onToggleTheme={toggleTheme}
        onOpenTemplates={() => {
          setTemplateSaveMode(false);
          setTemplateModalOpen(true);
        }}
        onOpenSaveAsTemplate={() => {
          setTemplateSaveMode(true);
          setTemplateModalOpen(true);
        }}
        onOpenLibrary={() => setLibraryDrawerOpen(true)}
        onExportJson={handleExportJson}
        onImportJsonFile={handleImportJsonFile}
        onPrintPdf={() => void handleExportPdf()}
      />

      {/* Alertas de armazenamento ou importação */}
      {(storageWarning || toast) && (
        <div className="no-print px-4 pt-2 space-y-1.5">
          {storageWarning && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <span>{storageWarning}</span>
              </div>
            </div>
          )}
          {toast && (
            <div
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                toast.type === 'error'
                  ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/70 dark:text-red-200'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="rounded p-0.5 hover:bg-black/5 cursor-pointer"
                aria-label="Fechar aviso"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Área Principal Split-Screen */}
      <main
        ref={mainRef}
        className="print-reset flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden"
        style={{ '--split-width': `${splitRatio}%` } as CSSProperties}
      >
        {viewMode !== 'preview' && (
          <div
            className={`no-print min-h-0 ${
              viewMode === 'split'
                ? 'h-1/2 lg:h-full w-full lg:w-[var(--split-width)] lg:shrink-0'
                : 'h-full w-full max-w-4xl mx-auto'
            }`}
          >
            <EditorPanel
              document={activeDocument}
              onChange={handlePatchDocument}
            />
          </div>
        )}

        {viewMode === 'split' && (
          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label="Redimensionar largura entre Editor e Preview"
            aria-valuemin={MIN_SPLIT_PCT}
            aria-valuemax={MAX_SPLIT_PCT}
            aria-valuenow={Math.round(splitRatio)}
            title="Arraste para redimensionar (duplo clique para centralizar 50/50)"
            onPointerDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
            onDoubleClick={() => setSplitRatio(50)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setSplitRatio((r) => Math.max(MIN_SPLIT_PCT, r - 2));
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setSplitRatio((r) => Math.min(MAX_SPLIT_PCT, r + 2));
              } else if (e.key === 'Home') {
                e.preventDefault();
                setSplitRatio(50);
              }
            }}
            className={`no-print hidden lg:flex w-2 shrink-0 cursor-col-resize items-center justify-center border-x border-slate-200/80 dark:border-slate-800 transition-colors focus:outline-none ${
              isResizing
                ? 'bg-blue-500/25 dark:bg-blue-500/30'
                : 'bg-slate-200/70 hover:bg-blue-500/20 dark:bg-slate-900 dark:hover:bg-blue-500/25'
            }`}
          >
            <span
              className={`h-10 w-0.5 rounded-full transition-colors ${
                isResizing
                  ? 'bg-blue-600 dark:bg-blue-400'
                  : 'bg-slate-400 dark:bg-slate-600'
              }`}
            />
          </div>
        )}

        {viewMode !== 'editor' && (
          <div
            className={`print-reset min-h-0 min-w-0 ${
              viewMode === 'split'
                ? 'h-1/2 lg:h-full lg:flex-1 border-t lg:border-t-0 border-slate-300 dark:border-slate-800'
                : 'h-full w-full'
            }`}
          >
            <PreviewPanel document={activeDocument} />
          </div>
        )}
      </main>

      {templateModalOpen && (
        <TemplateModal
          startInSaveMode={templateSaveMode}
          activeDocument={activeDocument}
          customTemplates={customTemplates}
          onClose={() => {
            setTemplateModalOpen(false);
            setTemplateSaveMode(false);
          }}
          onSelectTemplate={(templateId) => {
            const created = createFromTemplate(templateId);
            showToast('success', `Modelo "${created.title}" criado.`);
          }}
          onSelectCustomTemplate={(customTemplateId) => {
            const created = createFromCustomTemplate(customTemplateId);
            if (created) {
              showToast('success', `POP criado a partir do modelo "${created.title}".`);
            }
          }}
          onSaveCurrentAsTemplate={(name, subtitle) => {
            const saved = saveCurrentAsTemplate(name, subtitle);
            showToast('success', `Modelo "${saved.name}" salvo localmente.`);
          }}
          onDeleteCustomTemplate={(customTemplateId) => {
            deleteCustomTemplate(customTemplateId);
            showToast('success', 'Modelo personalizado removido.');
          }}
        />
      )}

      <LibraryDrawer
        open={libraryDrawerOpen}
        documents={library.documents}
        activeDocumentId={activeDocument.id}
        onClose={() => setLibraryDrawerOpen(false)}
        onSelect={selectDocument}
        onDuplicate={duplicateDocument}
        onDelete={deleteDocument}
        onOpenTemplates={() => {
          setTemplateSaveMode(false);
          setTemplateModalOpen(true);
        }}
      />
    </div>
  );
}

export default App;
