import type { POPDocument } from '../../../types/pop';
import { formatDateBR } from '../../../utils/id';
import { CalloutBlock } from '../shared/CalloutBlock';
import { SignatureBlock } from '../shared/SignatureBlock';

interface LayoutProps {
  document: POPDocument;
}

export function ModernCardsLayout({ document }: LayoutProps) {
  const accent = document.primaryColor || '#1E3A8A';
  const filteredPrereqs = document.prerequisites.filter((p) => p.trim());

  return (
    <div className="space-y-4 text-[11.5px] leading-relaxed text-slate-900">
      {/* Banner Institucional Moderno */}
      <header
        className="print-avoid-break rounded-xl border border-slate-200 p-4"
        style={{
          borderLeftWidth: '6px',
          borderLeftColor: accent,
          backgroundColor: `${accent}08`,
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-pop-mono rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {document.code || 'POP'}
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
                v{document.version || '1.0'} • {document.status}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {document.organizationName || ''} {/* Não adicionar nada pls*/}
              </span>
            </div>

            <h1 className="mt-2 text-[16px] font-bold text-slate-950 leading-snug">
              {document.title.trim() || 'Procedimento Operacional Padrão'}
            </h1>
            <p className="mt-1 text-[11px] text-slate-600">
              {[
                document.department || 'Área não especificada',
                document.effectiveDate.trim()
                  ? `Vigência: ${formatDateBR(document.effectiveDate)}`
                  : null,
                document.classification || 'Uso Interno',
              ]
                .filter(Boolean)
                .join(' • ')}
            </p>
          </div>

          {document.logoBase64 && (
            <div className="rounded-lg bg-white p-2 border border-slate-200 shrink-0">
              <img
                src={document.logoBase64}
                alt="Logotipo institucional"
                className="h-11 max-w-[120px] object-contain"
              />
            </div>
          )}
        </div>
      </header>

      {/* Cards de Contexto (opcionais) */}
      {(document.objective.trim() || document.applicability.trim()) && (
        <div
          className={`grid grid-cols-1 ${document.objective.trim() && document.applicability.trim()
            ? 'sm:grid-cols-2'
            : ''
            } gap-3`}
        >
          {document.objective.trim() && (
            <section className="print-avoid-break rounded-lg border border-slate-200 bg-white p-3">
              <h2
                className="text-[10.5px] font-bold uppercase tracking-wider mb-1"
                style={{ color: accent }}
              >
                Objetivo
              </h2>
              <p className="whitespace-pre-line text-slate-700">
                {document.objective.trim()}
              </p>
            </section>
          )}

          {document.applicability.trim() && (
            <section className="print-avoid-break rounded-lg border border-slate-200 bg-white p-3">
              <h2
                className="text-[10.5px] font-bold uppercase tracking-wider mb-1"
                style={{ color: accent }}
              >
                Aplicabilidade
              </h2>
              <p className="whitespace-pre-line text-slate-700">
                {document.applicability.trim()}
              </p>
            </section>
          )}
        </div>
      )}

      {filteredPrereqs.length > 0 && (
        <section className="print-avoid-break rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <h2
            className="text-[10.5px] font-bold uppercase tracking-wider mb-1.5"
            style={{ color: accent }}
          >
            Pré-requisitos Operacionais
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
            {filteredPrereqs.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[11px]">
                <span
                  className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: accent }}
                />
                <span className="text-slate-800">{item}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Blocos do Procedimento */}
      <section className="space-y-3">
        <h2
          className="print-keep-with-next text-[11.5px] font-bold uppercase tracking-wider"
          style={{ color: accent }}
        >
          Etapas do Procedimento
        </h2>

        {document.steps.length === 0 ? (
          <p className="text-slate-500 italic">Nenhuma etapa definida.</p>
        ) : (
          document.steps.map((step, index) => {
            const substeps = step.substeps.filter((s) => s.trim());
            return (
              <article
                key={step.id}
                className="print-avoid-break rounded-lg border border-slate-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                style={{ borderLeftWidth: '4px', borderLeftColor: accent }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: accent }}
                    >
                      {index + 1}
                    </span>
                    <h3 className="text-[12.5px] font-bold text-slate-950">
                      {step.title.trim() || `Etapa ${index + 1}`}
                    </h3>
                  </div>

                  {step.role?.trim() && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                      {step.role}
                    </span>
                  )}
                </div>

                {step.action.trim() && (
                  <div className="mt-2">
                    <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      Ação
                    </p>
                    <p className="whitespace-pre-line text-slate-800">
                      {step.action}
                    </p>
                  </div>
                )}

                {substeps.length > 0 && (
                  <div className="mt-2.5 rounded-md bg-slate-50 px-3 py-2 border border-slate-100">
                    <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Subpassos de Conferência
                    </p>
                    <ul className="space-y-1 text-[11px] text-slate-700">
                      {substeps.map((sub, subIdx) => (
                        <li key={subIdx} className="flex items-start gap-2">
                          <span
                            className="font-pop-mono text-[10px] font-bold shrink-0 mt-0.5"
                            style={{ color: accent }}
                          >
                            {index + 1}.{subIdx + 1}
                          </span>
                          <span>{sub}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {step.callouts.map((callout) => (
                  <CalloutBlock key={callout.id} callout={callout} />
                ))}
              </article>
            );
          })
        )}
      </section>

      {/* Contingência */}
      {document.exceptions.length > 0 && (
        <section>
          <h2
            className="print-keep-with-next text-[11.5px] font-bold uppercase tracking-wider mb-2"
            style={{ color: accent }}
          >
            Contingência & Escalonamento
          </h2>
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                  <th className="px-3 py-1.5 text-left font-bold w-[32%]">
                    Cenário de Erro
                  </th>
                  <th className="px-3 py-1.5 text-left font-bold w-[42%]">
                    Conduta Recomendada
                  </th>
                  <th className="px-3 py-1.5 text-left font-bold w-[26%]">
                    Escalonamento
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {document.exceptions.map((exc) => (
                  <tr key={exc.id}>
                    <td className="px-3 py-2 align-top font-semibold text-slate-900">
                      {exc.scenario || '—'}
                    </td>
                    <td className="px-3 py-2 align-top text-slate-700 whitespace-pre-line">
                      {exc.action || '—'}
                    </td>
                    <td className="px-3 py-2 align-top text-slate-700">
                      {exc.escalation || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {document.completionCriteria.trim() && (
        <section
          className="print-avoid-break rounded-lg border border-slate-200 p-3"
          style={{ backgroundColor: `${accent}06` }}
        >
          <h2
            className="text-[10.5px] font-bold uppercase tracking-wider mb-1"
            style={{ color: accent }}
          >
            Critério de Conclusão e Evidências
          </h2>
          <p className="whitespace-pre-line text-slate-800">
            {document.completionCriteria}
          </p>
        </section>
      )}

      <SignatureBlock document={document} bordered />
    </div>
  );
}
