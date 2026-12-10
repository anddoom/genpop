import type { ReactNode } from 'react';
import type { POPDocument } from '../../types/pop';
import { formatDateBR } from '../../utils/id';

interface PrintShellProps {
  document: POPDocument;
  children: ReactNode;
}

export function PrintShell({ document, children }: PrintShellProps) {
  const dateParts: string[] = [];
  if (document.effectiveDate.trim()) {
    dateParts.push(`Vigência: ${formatDateBR(document.effectiveDate)}`);
  }
  if (document.reviewDate.trim()) {
    dateParts.push(`Revisão: ${formatDateBR(document.reviewDate)}`);
  }

  return (
    <div className="a4-sheet font-pop-sans shadow-lg ring-1 ring-slate-900/5 mx-auto text-slate-900">
      <table className="print-table">
        {/* Faixa institucional repetida apenas nas páginas impressas */}
        <thead className="print-only-strip">
          <tr>
            <td className="pb-2">
              <div className="flex items-center justify-between border-b border-slate-300 pb-1 text-[8.5pt] text-slate-500">
                <span className="font-semibold text-slate-700">
                  {document.organizationName || 'Documento Controlado'} •{' '}
                  {document.code || 'POP'} (v{document.version || '1.0'})
                </span>
                <span>
                  {document.classification || 'Uso Interno'} • {document.status}
                </span>
              </div>
            </td>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className="align-top">{children}</td>
          </tr>
        </tbody>

        <tfoot>
          <tr>
            <td className="pt-4">
              <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 text-[9px] text-slate-500">
                <span>
                  {document.code || 'POP'} • v{document.version || '1.0'} •{' '}
                  {document.classification || 'Uso Interno'}
                </span>
                {dateParts.length > 0 && <span>{dateParts.join(' | ')}</span>}
              </div>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
