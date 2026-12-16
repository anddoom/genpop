import { useEffect, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { NAV_GROUPS, type DocPageId } from '../data/docsContent';
import { MethodBadge } from './MethodBadge';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPage: (id: DocPageId) => void;
}

export function SearchModal({ open, onClose, onSelectPage }: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matches = NAV_GROUPS.flatMap((group) =>
    group.items
      .filter(
        (item) =>
          !q ||
          item.label.toLowerCase().includes(q) ||
          group.title.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
      )
      .map((item) => ({ ...item, group: group.title }))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <Search className="h-4 w-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar endpoints, tools MCP, schema..."
            className="flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="docs-scroll max-h-80 overflow-y-auto p-2 space-y-1">
          {matches.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Nenhum resultado encontrado para &ldquo;{query}&rdquo;.
            </p>
          ) : (
            matches.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id);
                  setQuery('');
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  {item.method && <MethodBadge method={item.method} compact />}
                  <div>
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-zinc-500">{item.group}</p>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

