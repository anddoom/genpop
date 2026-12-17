import { useRef } from 'react';
import {
  BookOpenText,
  BookmarkPlus,
  Columns2,
  Download,
  Eye,
  FileDown,
  FilePlus2,
  FolderOpen,
  Library,
  Loader2,
  Moon,
  PanelLeft,
  Sun,
} from 'lucide-react';
import type { AppTheme } from '../../hooks/useAppTheme';
import type { POPDocument } from '../../types/pop';
import { BrandLogo } from '../BrandLogo';

export type WorkspaceViewMode = 'split' | 'editor' | 'preview';

interface TopToolbarProps {
  activeDocument: POPDocument;
  totalDocuments: number;
  viewMode: WorkspaceViewMode;
  theme: AppTheme;
  isExportingPdf?: boolean;
  lastSavedAt: string;
  onChangeViewMode: (mode: WorkspaceViewMode) => void;
  onToggleTheme: () => void;
  onOpenTemplates: () => void;
  onOpenSaveAsTemplate: () => void;
  onOpenLibrary: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onPrintPdf: () => void;
}

export function TopToolbar({
  activeDocument,
  totalDocuments,
  viewMode,
  theme,
  isExportingPdf = false,
  lastSavedAt,
  onChangeViewMode,
  onToggleTheme,
  onOpenTemplates,
  onOpenSaveAsTemplate,
  onOpenLibrary,
  onExportJson,
  onImportJsonFile,
  onPrintPdf,
}: TopToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const savedTimeLabel = (() => {
    const d = new Date(lastSavedAt);
    if (Number.isNaN(d.getTime())) return 'Salvo localmente';
    return `Salvo às ${d.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  })();

  const groupBtn =
    'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/80 transition-colors cursor-pointer';

  const singleBtn =
    'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:hover:border-slate-600 transition-colors cursor-pointer';

  return (
    <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-4 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Marca */}
      <div className="flex items-center gap-3 min-w-0">
        <BrandLogo className="h-9 w-9 shrink-0" />
        <div className="min-w-0">
          <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
            GenPoP
          </h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {activeDocument.code ||
                (activeDocument.documentType === 'manual' ? 'Manual' : 'SEM-CÓDIGO')}
            </span>{' '}
            • v{activeDocument.version || '1.0'} • {savedTimeLabel}
          </p>
        </div>
      </div>

      {/* Atalhos agrupados & exportação */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Grupo unificado: Biblioteca, Modelos e Arquivos */}
        <div className="inline-flex flex-wrap items-center rounded-lg border border-slate-200 bg-white divide-x divide-slate-200 overflow-hidden dark:border-slate-700 dark:bg-slate-800 dark:divide-slate-700">
          <button
            type="button"
            onClick={onOpenLibrary}
            className={groupBtn}
            title="Gerenciar POPs salvos neste navegador"
          >
            <Library className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span>Meus POPs</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
              {totalDocuments}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenTemplates}
            className={groupBtn}
            title="Criar novo POP a partir de um modelo"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            <span>Novo Modelo</span>
          </button>

          <button
            type="button"
            onClick={onOpenSaveAsTemplate}
            className={groupBtn}
            title="Salvar o documento atual como modelo reutilizável"
          >
            <BookmarkPlus className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="hidden sm:inline">Salvar Modelo</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className={groupBtn}
            title="Salvar backup local em arquivo .json"
          >
            <Download className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Backup (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={groupBtn}
            title="Importar POP de um arquivo .json local"
          >
            <FolderOpen className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Abrir Arquivo</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onImportJsonFile(file);
              e.target.value = '';
            }
          }}
        />

        {/* Alternador Split / Editor / Preview */}
        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
          role="group"
          aria-label="Modo de visualização"
        >
          <button
            type="button"
            onClick={() => onChangeViewMode('editor')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'editor'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
            title="Expandir apenas Editor"
          >
            <PanelLeft className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Editor</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('split')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'split'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
            title="Tela dividida (Editor + Preview A4)"
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Dividido</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('preview')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'preview'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
            title="Expandir Preview A4"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Preview</span>
          </button>
        </div>

        {/* Documentação & API */}
        <a
          href="https://docs.pop.eipiai.uk/"
          target="_blank"
          rel="noopener noreferrer"
          className={singleBtn}
          title="Abrir documentação da API e MCP"
        >
          <BookOpenText className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          <span className="hidden md:inline">API &amp; Docs</span>
        </a>

        {/* Modo Noturno (apenas interface do app) */}
        <button
          type="button"
          onClick={onToggleTheme}
          className={singleBtn}
          title={
            theme === 'dark'
              ? 'Ativar modo claro na interface'
              : 'Ativar modo noturno na interface (mantém a folha A4 clara)'
          }
          aria-label="Alternar modo noturno da interface"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-slate-600" />
          )}
        </button>

        {/* Exportar PDF */}
        <button
          type="button"
          disabled={isExportingPdf}
          onClick={onPrintPdf}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
        >
          {isExportingPdf ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileDown className="h-3.5 w-3.5" />
          )}
          <span>{isExportingPdf ? 'Gerando PDF...' : 'Exportar PDF'}</span>
        </button>
      </div>
    </header>
  );
}
