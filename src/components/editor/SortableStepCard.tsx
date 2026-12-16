import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Lightbulb,
  Plus,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { CalloutType, StepBlock, StepCallout } from '../../types/pop';
import { createId } from '../../utils/id';

interface SortableStepCardProps {
  step: StepBlock;
  index: number;
  total: number;
  primaryColor: string;
  isManual?: boolean;
  onUpdate: (patch: Partial<StepBlock>) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  onRemove: () => void;
}

const CALLOUT_META: Record<
  CalloutType,
  { label: string; borderClass: string; bgClass: string; textClass: string }
> = {
  warning: {
    label: 'Ponto de Atenção / Alerta',
    borderClass: 'border-amber-300 dark:border-amber-700/70',
    bgClass: 'bg-amber-50/70 dark:bg-amber-950/35',
    textClass: 'text-amber-900 dark:text-amber-200',
  },
  example: {
    label: 'Exemplo Prático / Comando',
    borderClass: 'border-slate-300 dark:border-slate-700',
    bgClass: 'bg-slate-100/80 dark:bg-slate-800/70',
    textClass: 'text-slate-900 dark:text-slate-100',
  },
  tip: {
    label: 'Dica Operacional',
    borderClass: 'border-sky-300 dark:border-sky-800/70',
    bgClass: 'bg-sky-50/70 dark:bg-sky-950/35',
    textClass: 'text-sky-900 dark:text-sky-200',
  },
};

export function SortableStepCard({
  step,
  index,
  total,
  primaryColor,
  isManual = false,
  onUpdate,
  onMove,
  onRemove,
}: SortableStepCardProps) {
  const [collapsed, setCollapsed] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: step.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const addSubstep = () => {
    onUpdate({ substeps: [...step.substeps, ''] });
  };

  const updateSubstep = (subIdx: number, value: string) => {
    const next = [...step.substeps];
    next[subIdx] = value;
    onUpdate({ substeps: next });
  };

  const removeSubstep = (subIdx: number) => {
    onUpdate({ substeps: step.substeps.filter((_, i) => i !== subIdx) });
  };

  const addCallout = (type: CalloutType) => {
    const nextCallout: StepCallout = {
      id: createId('callout'),
      type,
      content: '',
    };
    onUpdate({ callouts: [...step.callouts, nextCallout] });
  };

  const updateCallout = (calloutId: string, patch: Partial<StepCallout>) => {
    onUpdate({
      callouts: step.callouts.map((c) =>
        c.id === calloutId ? { ...c, ...patch } : c
      ),
    });
  };

  const removeCallout = (calloutId: string) => {
    onUpdate({
      callouts: step.callouts.filter((c) => c.id !== calloutId),
    });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border bg-white dark:bg-slate-900/90 transition-shadow ${
        isDragging
          ? 'z-30 border-blue-500 shadow-lg ring-2 ring-blue-500/20'
          : 'border-slate-200 dark:border-slate-700/80 shadow-xs'
      }`}
    >
      {/* Cabeçalho da Etapa */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-3 py-2 rounded-t-xl dark:border-slate-800 dark:bg-slate-800/70">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 touch-none"
            title="Arrastar para reordenar etapa"
            aria-label={`Arrastar etapa ${index + 1}`}
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <span
            className="inline-flex h-5 min-w-5 items-center justify-center rounded px-1.5 text-[11px] font-bold text-white shrink-0"
            style={{ backgroundColor: primaryColor || '#1E3A8A' }}
          >
            {index + 1}
          </span>

          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="flex items-center gap-1 min-w-0 text-left cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            )}
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              {step.title.trim() || `${isManual ? 'Seção' : 'Etapa'} ${index + 1} (sem título)`}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, index - 1)}
            className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            title="Subir etapa"
            aria-label="Subir etapa"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(index, index + 1)}
            className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            title="Descer etapa"
            aria-label="Descer etapa"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 cursor-pointer"
            title="Remover etapa"
            aria-label={`Remover etapa ${index + 1}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Corpo da Etapa */}
      {!collapsed && (
        <div className="p-3.5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isManual ? 'Título do Capítulo / Seção' : 'Título da Etapa'}
              </label>
              <input
                type="text"
                data-editor-field="true"
                value={step.title}
                onChange={(e) => onUpdate({ title: e.target.value })}
                placeholder={
                  isManual
                    ? 'Ex: Primeiro acesso e configuração do perfil'
                    : 'Ex: Validar aprovação formal no chamado'
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isManual ? 'Tag / Módulo (Opcional)' : 'Responsável (Opcional)'}
              </label>
              <input
                type="text"
                data-editor-field="true"
                value={step.role ?? ''}
                onChange={(e) => onUpdate({ role: e.target.value })}
                placeholder={isManual ? 'Ex: Módulo Financeiro' : 'Ex: Analista N1'}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isManual ? 'Conteúdo / Instruções' : 'Descrição Detalhada da Ação'}
            </label>
            <textarea
              rows={3}
              data-editor-field="true"
              value={step.action}
              onChange={(e) => onUpdate({ action: e.target.value })}
              placeholder={
                isManual
                  ? 'Explique de forma clara como utilizar ou executar esta seção...'
                  : 'Descreva exatamente o que deve ser feito nesta etapa...'
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Subpassos / Tópicos */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {isManual ? 'Tópicos / Itens' : 'Subpassos'} ({step.substeps.length})
              </span>
              <button
                type="button"
                onClick={addSubstep}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                {isManual ? 'Tópico' : 'Subpasso'}
              </button>
            </div>

            {step.substeps.length > 0 && (
              <div className="space-y-1.5">
                {step.substeps.map((sub, subIdx) => (
                  <div key={subIdx} className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 w-7 text-right shrink-0">
                      {index + 1}.{subIdx + 1}
                    </span>
                    <input
                      type="text"
                      data-editor-field="true"
                      value={sub}
                      onChange={(e) => updateSubstep(subIdx, e.target.value)}
                      placeholder="Detalhe específico ou conferência..."
                      className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeSubstep(subIdx)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 cursor-pointer"
                      aria-label="Remover subpasso"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Callouts */}
          <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Blocos Complementares
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addCallout('warning')}
                  className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/60 cursor-pointer"
                >
                  <AlertTriangle className="h-3 w-3" />+ Alerta
                </button>
                <button
                  type="button"
                  onClick={() => addCallout('example')}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <Terminal className="h-3 w-3" />+ Exemplo/Comando
                </button>
                <button
                  type="button"
                  onClick={() => addCallout('tip')}
                  className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-800 hover:bg-sky-100 dark:border-sky-800/80 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/60 cursor-pointer"
                >
                  <Lightbulb className="h-3 w-3" />+ Dica
                </button>
              </div>
            </div>

            {step.callouts.length > 0 && (
              <div className="space-y-2">
                {step.callouts.map((callout) => {
                  const meta = CALLOUT_META[callout.type];
                  return (
                    <div
                      key={callout.id}
                      className={`rounded-lg border ${meta.borderClass} ${meta.bgClass} p-2.5 space-y-1.5`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={callout.type}
                          onChange={(e) =>
                            updateCallout(callout.id, {
                              type: e.target.value as CalloutType,
                            })
                          }
                          className={`rounded border border-slate-300/80 bg-white px-2 py-0.5 text-[11px] font-semibold ${meta.textClass} focus:outline-none dark:border-slate-700 dark:bg-slate-900`}
                        >
                          <option value="warning">Ponto de Atenção / Alerta</option>
                          <option value="example">Exemplo Prático / Comando</option>
                          <option value="tip">Dica Operacional</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removeCallout(callout.id)}
                          className="rounded p-1 text-slate-500 hover:bg-white/80 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-red-400 cursor-pointer"
                          aria-label="Remover bloco complementar"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        data-editor-field="true"
                        value={callout.content}
                        onChange={(e) =>
                          updateCallout(callout.id, { content: e.target.value })
                        }
                        placeholder={
                          callout.type === 'example'
                            ? 'Digite um comando, modelo de mensagem ou exemplo...'
                            : 'Escreva a orientação complementar...'
                        }
                        className={`w-full rounded-md border border-slate-300/80 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                          callout.type === 'example' ? 'font-mono' : ''
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
