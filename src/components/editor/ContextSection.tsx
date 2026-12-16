import { Plus, Trash2 } from 'lucide-react';
import type { POPDocument } from '../../types/pop';

interface ContextSectionProps {
  document: POPDocument;
  onChange: (patch: Partial<POPDocument>) => void;
}

export function ContextSection({ document, onChange }: ContextSectionProps) {
  const isManual = document.documentType === 'manual';

  const updatePrerequisite = (index: number, value: string) => {
    const next = [...document.prerequisites];
    next[index] = value;
    onChange({ prerequisites: next });
  };

  const addPrerequisite = () => {
    onChange({ prerequisites: [...document.prerequisites, ''] });
  };

  const removePrerequisite = (index: number) => {
    onChange({
      prerequisites: document.prerequisites.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          {isManual ? 'Introdução / Visão Geral' : 'Objetivo'}{' '}
          <span className="font-normal text-slate-500 dark:text-slate-400">
            {isManual
              ? '(Opcional — Sobre o que trata este manual)'
              : '(Opcional — Para que serve e resultado esperado)'}
          </span>
        </label>
        <textarea
          rows={3}
          data-editor-field="true"
          value={document.objective}
          onChange={(e) => onChange({ objective: e.target.value })}
          placeholder={
            isManual
              ? 'Opcional: apresente o propósito do manual e o que o leitor aprenderá...'
              : 'Opcional: descreva o objetivo principal e o resultado esperado...'
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          {isManual ? 'Público-alvo & Quando Consultar' : 'Aplicabilidade'}{' '}
          <span className="font-normal text-slate-500 dark:text-slate-400">
            {isManual
              ? '(Opcional — Para quem este guia foi escrito)'
              : '(Opcional — Quando usar e quem deve executar)'}
          </span>
        </label>
        <textarea
          rows={2}
          data-editor-field="true"
          value={document.applicability}
          onChange={(e) => onChange({ applicability: e.target.value })}
          placeholder={
            isManual
              ? 'Opcional: indique perfis de usuários, equipes ou situações de consulta...'
              : 'Opcional: indique áreas, cargos e cenários em que este POP se aplica...'
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isManual
              ? 'Antes de Começar (Acessos, ferramentas ou requisitos)'
              : 'Pré-requisitos (Acessos, ferramentas ou condições iniciais)'}
          </label>
          <button
            type="button"
            onClick={addPrerequisite}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar item
          </button>
        </div>

        {document.prerequisites.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
            Nenhum pré-requisito listado. Clique em &ldquo;Adicionar item&rdquo; caso existam acessos ou insumos obrigatórios.
          </p>
        ) : (
          <div className="space-y-2">
            {document.prerequisites.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400 w-5 text-right shrink-0">
                  {idx + 1}.
                </span>
                <input
                  type="text"
                  data-editor-field="true"
                  value={item}
                  onChange={(e) => updatePrerequisite(idx, e.target.value)}
                  placeholder="Ex: Acesso VPN com MFA habilitado"
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => removePrerequisite(idx)}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400 cursor-pointer"
                  aria-label="Remover pré-requisito"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
