import { AlertTriangle, Lightbulb, Terminal } from 'lucide-react';
import type { StepCallout } from '../../../types/pop';

interface CalloutBlockProps {
  callout: StepCallout;
}

export function CalloutBlock({ callout }: CalloutBlockProps) {
  if (!callout.content.trim()) return null;

  if (callout.type === 'warning') {
    return (
      <div className="print-avoid-break mt-2 rounded border-l-4 border-amber-600 bg-amber-50/75 px-3 py-2 text-[11.5px] leading-relaxed text-amber-950">
        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[10px] mb-0.5">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>Ponto de Atenção</span>
        </div>
        <p className="whitespace-pre-line">{callout.content}</p>
      </div>
    );
  }

  if (callout.type === 'example') {
    return (
      <div className="print-avoid-break mt-2 rounded border border-slate-300 border-l-4 border-l-slate-700 bg-slate-50 px-3 py-2 text-[11.5px] leading-relaxed text-slate-900">
        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[10px] text-slate-600 mb-1">
          <Terminal className="h-3.5 w-3.5 shrink-0" />
          <span>Exemplo Prático / Comando</span>
        </div>
        <pre className="font-pop-mono whitespace-pre-wrap break-words text-[11px] leading-snug text-slate-800">
          {callout.content}
        </pre>
      </div>
    );
  }

  return (
    <div className="print-avoid-break mt-2 rounded border-l-4 border-sky-600 bg-sky-50/70 px-3 py-2 text-[11.5px] leading-relaxed text-sky-950">
      <div className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[10px] text-sky-800 mb-0.5">
        <Lightbulb className="h-3.5 w-3.5 shrink-0" />
        <span>Dica Operacional</span>
      </div>
      <p className="whitespace-pre-line">{callout.content}</p>
    </div>
  );
}
