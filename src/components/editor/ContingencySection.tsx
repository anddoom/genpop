import { Plus, Trash2 } from 'lucide-react';
import type { ExceptionItem, POPDocument } from '../../types/pop';
import { createId } from '../../utils/id';

interface ContingencySectionProps {
  document: POPDocument;
  onChange: (patch: Partial<POPDocument>) => void;
}

export function ContingencySection({
  document,
  onChange,
}: ContingencySectionProps) {
  const isManual = document.documentType === 'manual';

  const addException = () => {
    const nextItem: ExceptionItem = {
      id: createId('exc'),
      scenario: '',
      action: '',
      escalation: '',
    };
    onChange({ exceptions: [...document.exceptions, nextItem] });
  };

  const updateException = (id: string, patch: Partial<ExceptionItem>) => {
    onChange({
      exceptions: document.exceptions.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const removeException = (id: string) => {
    onChange({
      exceptions: document.exceptions.filter((item) => item.id !== id),
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isManual
              ? 'Solução de Problemas & FAQ (Dúvidas Frequentes)'
              : 'Tabela de Contingência (“Se der erro → Faça isso”)'}
          </label>
          <button
            type="button"
            onClick={addException}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {isManual ? 'Adicionar tópico' : 'Adicionar cenário'}
          </button>
        </div>

        {document.exceptions.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
            {isManual
              ? 'Nenhum item de FAQ ou solução de problemas cadastrado.'
              : 'Nenhum cenário de contingência cadastrado.'}
          </p>
        ) : (
          <div className="space-y-3">
            {document.exceptions.map((exc, idx) => (
              <div
                key={exc.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2 dark:border-slate-700/80 dark:bg-slate-800/50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {isManual ? `Item #${idx + 1}` : `Cenário #${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeException(exc.id)}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remover
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-0.5">
                    {isManual ? 'Dúvida ou Problema Comum' : 'Falha / Cenário de Exceção'}
                  </label>
                  <input
                    type="text"
                    data-editor-field="true"
                    value={exc.scenario}
                    onChange={(e) =>
                      updateException(exc.id, { scenario: e.target.value })
                    }
                    placeholder={
                      isManual
                        ? 'Ex: Esqueci minha senha ou tela não carrega'
                        : 'Ex: Falha de autenticação ou sistema indisponível'
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-0.5">
                      {isManual ? 'Solução / Como Resolver' : 'Ação Imediata'}
                    </label>
                    <textarea
                      rows={2}
                      data-editor-field="true"
                      value={exc.action}
                      onChange={(e) =>
                        updateException(exc.id, { action: e.target.value })
                      }
                      placeholder={
                        isManual
                          ? 'Passo a passo para resolver...'
                          : 'O que executar imediatamente...'
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-0.5">
                      {isManual ? 'Suporte / Contato' : 'Escalonamento / Contato'}
                    </label>
                    <textarea
                      rows={2}
                      data-editor-field="true"
                      value={exc.escalation}
                      onChange={(e) =>
                        updateException(exc.id, { escalation: e.target.value })
                      }
                      placeholder={
                        isManual
                          ? 'Ex: suporte@empresa.com ou Ramal 1200'
                          : 'Quem acionar (Ex: Plantão N2 / Gestor)'
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          {isManual
            ? 'Considerações Finais & Canal de Suporte (Opcional)'
            : 'Critério de Conclusão e Registro de Evidências'}
        </label>
        <textarea
          rows={3}
          data-editor-field="true"
          value={document.completionCriteria}
          onChange={(e) => onChange({ completionCriteria: e.target.value })}
          placeholder={
            isManual
              ? 'Opcional: informe canais de atendimento, horários de suporte ou observações finais...'
              : 'Descreva quando o procedimento é considerado concluído e onde armazenar evidências...'
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>
    </div>
  );
}
