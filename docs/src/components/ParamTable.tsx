import type { ParamSpec } from '../data/docsContent';

interface ParamTableProps {
  title?: string;
  params: ParamSpec[];
}

export function ParamTable({ title = 'Parâmetros', params }: ParamTableProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {title}
      </h3>
      <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800/80 dark:border-zinc-800 dark:bg-zinc-900/40">
        {params.map((param) => (
          <div key={param.name} className="px-4 py-3.5 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <code className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {param.name}
              </code>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {param.type}
              </span>
              {param.required && (
                <span className="rounded bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                  obrigatório
                </span>
              )}
              {param.defaultValue && (
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  padrão:{' '}
                  <code className="text-zinc-700 dark:text-zinc-300">
                    {param.defaultValue}
                  </code>
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {param.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

