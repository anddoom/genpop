import { useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  FileText,
  Trash2,
  X,
} from 'lucide-react';
import { MANUAL_TEMPLATES, POP_TEMPLATES } from '../../data/templates';
import type {
  CustomPOPTemplate,
  ManualTemplateId,
  POPDocument,
  TemplateId,
} from '../../types/pop';

interface TemplateModalProps {
  startInSaveMode?: boolean;
  activeDocument: POPDocument;
  customTemplates: CustomPOPTemplate[];
  onClose: () => void;
  onSelectTemplate: (templateId: TemplateId | ManualTemplateId) => void;
  onSelectCustomTemplate: (customTemplateId: string) => void;
  onSaveCurrentAsTemplate: (name: string, subtitle?: string) => void;
  onDeleteCustomTemplate: (customTemplateId: string) => void;
}

export function TemplateModal({
  startInSaveMode = false,
  activeDocument,
  customTemplates,
  onClose,
  onSelectTemplate,
  onSelectCustomTemplate,
  onSaveCurrentAsTemplate,
  onDeleteCustomTemplate,
}: TemplateModalProps) {
  const [showSaveForm, setShowSaveForm] = useState(startInSaveMode);
  const [templateName, setTemplateName] = useState(() =>
    activeDocument.title.trim()
      ? `Modelo: ${activeDocument.title.trim()}`
      : ''
  );
  const [templateSubtitle, setTemplateSubtitle] = useState(
    () => activeDocument.department.trim() || ''
  );

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCurrentAsTemplate(templateName, templateSubtitle);
    setShowSaveForm(false);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="template-modal-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              Modelos de Documento
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Crie um novo POP institucional ou Manual prático, ou salve o documento atual como modelo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Fechar janela de modelos"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="panel-scroll overflow-y-auto p-5 bg-slate-50/70 dark:bg-slate-950/60 space-y-5">
          {/* Bloco: Salvar estado atual como modelo */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <BookmarkPlus className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Criar modelo a partir do documento atual
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Salva layout, cor, logo, cabeçalho e etapas de &ldquo;
                    {activeDocument.code || 'POP atual'}&rdquo;
                  </p>
                </div>
              </div>

              {!showSaveForm && (
                <button
                  type="button"
                  onClick={() => setShowSaveForm(true)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  Salvar como modelo
                </button>
              )}
            </div>

            {showSaveForm && (
              <form
                onSubmit={handleSaveSubmit}
                className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nome do modelo
                    </label>
                    <input
                      type="text"
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="Ex: Padrão Infraestrutura TI"
                      autoFocus
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Descrição curta (opcional)
                    </label>
                    <input
                      type="text"
                      value={templateSubtitle}
                      onChange={(e) => setTemplateSubtitle(e.target.value)}
                      placeholder="Ex: Base com cabeçalho e aprovações da área"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSaveForm(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors cursor-pointer"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    Salvar modelo localmente
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Seção: Meus Modelos Personalizados */}
          {customTemplates.length > 0 && (
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Meus Modelos Personalizados ({customTemplates.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-600 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500 transition-all"
                  >
                    <div className="flex w-full items-center justify-between gap-2 mb-2">
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white text-[10px] font-bold"
                        style={{
                          backgroundColor: tpl.snapshot.primaryColor || '#1E3A8A',
                        }}
                      >
                        {tpl.snapshot.documentType === 'manual' ? 'MAN' : 'POP'}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {tpl.badge}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomTemplate(tpl.id)}
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 cursor-pointer"
                          title="Excluir modelo personalizado"
                          aria-label={`Excluir modelo ${tpl.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCustomTemplate(tpl.id);
                        onClose();
                      }}
                      className="text-left flex-1 cursor-pointer"
                    >
                      <h4 className="text-sm font-semibold text-slate-900 group-hover:text-blue-800 dark:text-slate-100 dark:group-hover:text-blue-300">
                        {tpl.name}
                      </h4>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {tpl.subtitle}
                      </p>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Seção: Modelos de Manual */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Modelos de Manual / Guia Prático
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MANUAL_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onSelectTemplate(tpl.id);
                    onClose();
                  }}
                  className="group flex flex-col items-start text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-600 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500 transition-all cursor-pointer"
                >
                  <div className="flex w-full items-center justify-between gap-2 mb-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-blue-950 dark:group-hover:text-blue-300">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {tpl.badge}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 group-hover:text-blue-800 dark:text-slate-100 dark:group-hover:text-blue-300">
                    {tpl.name}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tpl.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Seção: Modelos Padrão de POP */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Modelos de POP Institucional
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {POP_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onSelectTemplate(tpl.id);
                    onClose();
                  }}
                  className="group flex flex-col items-start text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-600 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500 transition-all cursor-pointer"
                >
                  <div className="flex w-full items-center justify-between gap-2 mb-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-blue-950 dark:group-hover:text-blue-300">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {tpl.badge}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 group-hover:text-blue-800 dark:text-slate-100 dark:group-hover:text-blue-300">
                    {tpl.name}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tpl.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
