import type { POPDocument } from '../../../types/pop';
import { formatDateBR } from '../../../utils/id';
import { CalloutBlock } from '../shared/CalloutBlock';
import { SignatureBlock } from '../shared/SignatureBlock';

interface LayoutProps {
  document: POPDocument;
}

export function ClassicInstitutionalLayout({ document }: LayoutProps) {
  const accent = document.primaryColor || '#1E3A8A';
  const filteredPrereqs = document.prerequisites.filter((p) => p.trim());
  const objectiveText = document.objective.trim();
  const applicabilityText = document.applicability.trim();
  const completionText = document.completionCriteria.trim();

  let sectionCounter = 1;
  const objectiveNum = objectiveText ? sectionCounter++ : null;
  const applicabilityNum = applicabilityText ? sectionCounter++ : null;
  const prereqsNum = filteredPrereqs.length > 0 ? sectionCounter++ : null;
  const procedureNum = sectionCounter++;
  const exceptionsNum = document.exceptions.length > 0 ? sectionCounter++ : null;
  const completionNum = completionText ? sectionCounter++ : null;

  return (
    <div className="space-y-5 text-[12px] leading-relaxed text-slate-900">
      {/* Cabeçalho ISO em grade tabelada */}
      <header className="print-avoid-break border border-slate-700">
        <div className="grid grid-cols-12">
          {/* Logotipo + Organização */}
          <div className="col-span-3 flex flex-col items-center justify-center border-r border-slate-700 p-2.5 text-center bg-slate-50/40">
            {document.logoBase64 ? (
              <img
                src={document.logoBase64}
                alt="Logotipo institucional"
                className="max-h-14 max-w-full object-contain mb-1.5"
              />
            ) : (
              <div
                className="mb-1.5 flex h-9 w-9 items-center justify-center rounded border text-[10px] font-bold text-white"
                style={{ backgroundColor: accent, borderColor: accent }}
              >
                POP
              </div>
            )}
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-700 leading-tight">
              {document.organizationName.trim() || ''} {/* Deixar vazio pls */}
            </p>
          </div>

          {/* Título Principal */}
          <div className="col-span-6 flex flex-col justify-center border-r border-slate-700 px-3.5 py-2.5 text-center">
            <p
              className="text-[9.5px] font-bold uppercase tracking-[0.14em]"
              style={{ color: accent }}
            >
              Procedimento Operacional Padrão
            </p>
            <h1 className="mt-1 text-[15px] font-bold text-slate-950 leading-snug">
              {document.title.trim() || 'Procedimento Sem Título'}
            </h1>
            <p className="mt-1 text-[10.5px] font-medium text-slate-600">
              Área Responsável: {document.department.trim() || '—'}
            </p>
          </div>

          {/* Metadados Controlados */}
          <div className="col-span-3 text-[10px] divide-y divide-slate-300">
            <div className="flex justify-between gap-1 px-2 py-1">
              <span className="font-semibold text-slate-600">Código:</span>
              <span className="font-pop-mono font-bold text-slate-900">
                {document.code || '—'}
              </span>
            </div>
            <div className="flex justify-between gap-1 px-2 py-1">
              <span className="font-semibold text-slate-600">Versão:</span>
              <span className="font-semibold text-slate-900">
                {document.version || '1.0'}
              </span>
            </div>
            {document.effectiveDate.trim() && (
              <div className="flex justify-between gap-1 px-2 py-1">
                <span className="font-semibold text-slate-600">Vigência:</span>
                <span>{formatDateBR(document.effectiveDate)}</span>
              </div>
            )}
            <div className="flex justify-between gap-1 px-2 py-1">
              <span className="font-semibold text-slate-600">Status:</span>
              <span className="font-semibold" style={{ color: accent }}>
                {document.status}
              </span>
            </div>
            <div className="flex justify-between gap-1 px-2 py-1">
              <span className="font-semibold text-slate-600">Classe:</span>
              <span>{document.classification || 'Uso Interno'}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Objetivo (opcional) */}
      {objectiveText && (
        <section>
          <h2
            className="print-keep-with-next border-b-2 pb-1 text-[12px] font-bold uppercase tracking-wider"
            style={{ borderColor: accent, color: accent }}
          >
            {objectiveNum}. Objetivo
          </h2>
          <p className="mt-2 whitespace-pre-line text-slate-800">
            {objectiveText}
          </p>
        </section>
      )}

      {/* Aplicabilidade (opcional) */}
      {applicabilityText && (
        <section>
          <h2
            className="print-keep-with-next border-b-2 pb-1 text-[12px] font-bold uppercase tracking-wider"
            style={{ borderColor: accent, color: accent }}
          >
            {applicabilityNum}. Aplicabilidade e Responsabilidades
          </h2>
          <p className="mt-2 whitespace-pre-line text-slate-800">
            {applicabilityText}
          </p>
        </section>
      )}

      {/* Pré-requisitos */}
      {filteredPrereqs.length > 0 && (
        <section>
          <h2
            className="print-keep-with-next border-b-2 pb-1 text-[12px] font-bold uppercase tracking-wider"
            style={{ borderColor: accent, color: accent }}
          >
            {prereqsNum}. Pré-requisitos e Condições Iniciais
          </h2>
          <ul className="mt-2 space-y-1 pl-4 list-disc text-slate-800">
            {filteredPrereqs.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Procedimento Operacional */}
      <section>
        <h2
          className="print-keep-with-next border-b-2 pb-1 text-[12px] font-bold uppercase tracking-wider"
          style={{ borderColor: accent, color: accent }}
        >
          {procedureNum}. Descrição do Procedimento
        </h2>

        <div className="mt-3 space-y-4">
          {document.steps.length === 0 ? (
            <p className="text-slate-500 italic">Nenhuma etapa definida.</p>
          ) : (
            document.steps.map((step, index) => {
              const stepPrefix = `${procedureNum}.${index + 1}`;
              const substeps = step.substeps.filter((s) => s.trim());

              return (
                <div
                  key={step.id}
                  className="print-avoid-break border-b border-slate-200 pb-3 last:border-b-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[12.5px] font-bold text-slate-950">
                      <span style={{ color: accent }}>{stepPrefix}</span>{' '}
                      {step.title.trim() || `Etapa ${index + 1}`}
                    </h3>
                    {step.role?.trim() && (
                      <span className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                        Responsável: {step.role}
                      </span>
                    )}
                  </div>

                  {step.action.trim() && (
                    <p className="mt-1.5 whitespace-pre-line text-slate-800">
                      {step.action}
                    </p>
                  )}

                  {substeps.length > 0 && (
                    <ol className="mt-2 space-y-1 pl-4 text-[11.5px] text-slate-800">
                      {substeps.map((sub, subIdx) => (
                        <li key={subIdx} className="flex items-start gap-2">
                          <span className="font-pop-mono text-[10.5px] font-semibold text-slate-500 shrink-0 mt-0.5">
                            {stepPrefix}.{subIdx + 1}
                          </span>
                          <span>{sub}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {step.callouts.map((callout) => (
                    <CalloutBlock key={callout.id} callout={callout} />
                  ))}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Contingências */}
      {document.exceptions.length > 0 && (
        <section>
          <h2
            className="print-keep-with-next border-b-2 pb-1 text-[12px] font-bold uppercase tracking-wider"
            style={{ borderColor: accent, color: accent }}
          >
            {exceptionsNum}. Contingências e Tratamento de Exceções
          </h2>
          <table className="mt-2.5 w-full border-collapse border border-slate-400 text-[11px]">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="border border-slate-400 px-2.5 py-1.5 text-left font-bold w-[32%]">
                  Cenário / Falha
                </th>
                <th className="border border-slate-400 px-2.5 py-1.5 text-left font-bold w-[42%]">
                  Ação Imediata
                </th>
                <th className="border border-slate-400 px-2.5 py-1.5 text-left font-bold w-[26%]">
                  Escalonamento
                </th>
              </tr>
            </thead>
            <tbody>
              {document.exceptions.map((exc) => (
                <tr key={exc.id}>
                  <td className="border border-slate-300 px-2.5 py-1.5 align-top font-medium text-slate-900">
                    {exc.scenario || '—'}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5 align-top text-slate-800 whitespace-pre-line">
                    {exc.action || '—'}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5 align-top text-slate-700">
                    {exc.escalation || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Critério de Conclusão */}
      {completionText && (
        <section className="print-avoid-break">
          <h2
            className="print-keep-with-next border-b-2 pb-1 text-[12px] font-bold uppercase tracking-wider"
            style={{ borderColor: accent, color: accent }}
          >
            {completionNum}. Critério de Conclusão e Evidências
          </h2>
          <p className="mt-2 whitespace-pre-line text-slate-800">
            {completionText}
          </p>
        </section>
      )}

      <SignatureBlock document={document} bordered />
    </div>
  );
}
