import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface CodeTab {
  id: string;
  label: string;
  code: string;
}

interface CodeBlockProps {
  title?: string;
  tabs: CodeTab[];
}

export function CodeBlock({ title, tabs }: CodeBlockProps) {
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? '');
  const [copied, setCopied] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  const handleCopy = async () => {
    if (!activeTab) return;
    try {
      await navigator.clipboard.writeText(activeTab.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-zinc-100 shadow-sm dark:border-zinc-800 dark:bg-[#111114]">
      {/* Header do bloco de código */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/90 px-3 py-2">
        <div className="flex items-center gap-1">
          {title && (
            <span className="mr-2 font-mono text-[11px] font-medium text-zinc-400">
              {title}
            </span>
          )}
          {tabs.length > 1 && (
            <div className="flex items-center gap-1">
              {tabs.map((tab) => {
                const isActive = tab.id === activeTab?.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTabId(tab.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700/80 bg-zinc-800/80 px-2 py-1 text-[11px] font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors cursor-pointer"
            title="Copiar código"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-300">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Conteúdo do código */}
      <pre className="docs-scroll max-h-[440px] overflow-auto p-4 text-[12px] leading-relaxed text-zinc-200">
        <code>{activeTab?.code ?? ''}</code>
      </pre>
    </div>
  );
}

