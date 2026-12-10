import type { POPDocument } from '../../../types/pop';
import { formatDateBR } from '../../../utils/id';

interface SignatureBlockProps {
  document: POPDocument;
  bordered?: boolean;
}

export function SignatureBlock({
  document,
  bordered = true,
}: SignatureBlockProps) {
  return (
    <div
      className={`print-avoid-break mt-5 grid grid-cols-2 gap-4 ${
        bordered
          ? 'border border-slate-300 rounded p-3 bg-slate-50/40'
          : 'pt-3 border-t border-slate-200'
      }`}
    >
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Elaborado por
        </p>
        <p className="mt-1 text-xs font-semibold text-slate-900">
          {document.author.trim() || '—'}
        </p>
        <p className="mt-3 border-t border-dashed border-slate-300 pt-1 text-[10px] text-slate-500">
          {document.effectiveDate.trim()
            ? `Vigência: ${formatDateBR(document.effectiveDate)}`
            : 'Assinatura / Data'}
        </p>
      </div>

      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Aprovado por
        </p>
        <p className="mt-1 text-xs font-semibold text-slate-900">
          {document.approver.trim() || '—'}
        </p>
        <p className="mt-3 border-t border-dashed border-slate-300 pt-1 text-[10px] text-slate-500">
          {document.reviewDate.trim()
            ? `Próxima Revisão: ${formatDateBR(document.reviewDate)}`
            : 'Assinatura / Data'}
        </p>
      </div>
    </div>
  );
}
