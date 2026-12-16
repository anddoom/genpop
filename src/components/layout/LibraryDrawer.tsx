import { CheckCircle2, Copy, FilePlus2, Trash2, X } from 'lucide-react';
import type { POPDocument } from '../../types/pop';

interface LibraryDrawerProps {
  open: boolean;
  documents: POPDocument[];
  activeDocumentId: string;
  onClose: () => void;
  onSelect: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenTemplates: () => void;
}

export function LibraryDrawer({
  open,
  documents,
  activeDocumentId,
  onClose,
  onSelect,
  onDuplicate,
  onDelete,
  onOpenTemplates,
}: LibraryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-start bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-r border-slate-200 dark:bg-slate-900 dark:border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="library-drawer-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              Meus Documentos (LocalStorage)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              POPs e Manuais armazenados apenas neste navegador • Zero nuvem
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Fechar biblioteca"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTemplates();
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Criar novo documento a partir de modelo
          </button>
        </div>

        <div className="panel-scroll flex-1 overflow-y-auto p-4 space-y-2.5">
          {documents.map((doc) => {
            const isActive = doc.id === activeDocumentId;
            const updatedLabel = (() => {
              const dt = new Date(doc.updatedAt);
              if (Number.isNaN(dt.getTime())) return '';
              return dt.toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
            })();

            return (
              <div
                key={doc.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isActive
                    ? 'border-blue-600 bg-blue-50/40 dark:border-blue-500 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(doc.id);
                      onClose();
                    }}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: doc.primaryColor || '#1E3A8A' }}
                      />
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          doc.documentType === 'manual'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        }`}
                      >
                        {doc.documentType === 'manual' ? 'Manual' : 'POP'}
                      </span>
                      {(doc.code || doc.documentType !== 'manual') && (
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {doc.code || 'SEM-CÓDIGO'}
                        </span>
                      )}
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        v{doc.version || '1.0'}
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 dark:text-blue-400">
                          <CheckCircle2 className="h-3 w-3" />
                          Em edição
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                      {doc.title ||
                        (doc.documentType === 'manual'
                          ? 'Manual sem título'
                          : 'POP sem título')}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {doc.department || 'Sem área'} • {doc.steps.length}{' '}
                      {doc.documentType === 'manual' ? 'seção(ões)' : 'etapa(s)'}
                      {updatedLabel ? ` • Atualizado ${updatedLabel}` : ''}
                    </p>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onDuplicate(doc.id)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                      title="Duplicar POP"
                      aria-label={`Duplicar ${doc.code}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(doc.id)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 cursor-pointer"
                      title={
                        documents.length <= 1
                          ? 'Limpar e reiniciar com modelo em branco'
                          : 'Excluir POP'
                      }
                      aria-label={`Excluir ${doc.code}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
