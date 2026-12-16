interface MethodBadgeProps {
  method: 'GET' | 'POST';
  compact?: boolean;
}

export function MethodBadge({ method, compact = false }: MethodBadgeProps) {
  const styles =
    method === 'GET'
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400 text-emerald-700 bg-emerald-50 border-emerald-200'
      : 'bg-sky-500/15 text-sky-400 border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-400 text-sky-700 bg-sky-50 border-sky-200';

  return (
    <span
      className={`inline-flex items-center justify-center rounded border font-mono font-semibold uppercase tracking-wider ${
        compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[11px]'
      } ${styles}`}
    >
      {method}
    </span>
  );
}

