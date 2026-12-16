import { useRef, useState } from 'react';
import { BookOpen, ClipboardCheck, ImagePlus, Trash2 } from 'lucide-react';
import { PRESET_PRIMARY_COLORS } from '../../data/presets';
import type { DocumentType, LayoutId, POPDocument } from '../../types/pop';
import { processLogoFileToBase64 } from '../../utils/image';

interface IdentitySectionProps {
  document: POPDocument;
  onChange: (patch: Partial<POPDocument>) => void;
}

const POP_LAYOUT_OPTIONS: Array<{
  id: LayoutId;
  name: string;
  description: string;
}> = [
  {
    id: 'classic-institutional',
    name: 'Institucional Clássico',
    description: 'Grade tabelada ISO, numeração formal (1., 1.1) e assinatura.',
  },
  {
    id: 'modern-cards',
    name: 'Guia em Blocos',
    description: 'Cartões limpos com barra lateral colorida e separação visual.',
  },
];

const MANUAL_LAYOUT_OPTIONS: Array<{
  id: LayoutId;
  name: string;
  description: string;
}> = [
  {
    id: 'manual-editorial',
    name: 'Editorial Limpo',
    description: 'Cabeçalho aberto sem caixas quadradas, linha fina e leitura fluida.',
  },
  {
    id: 'manual-modern',
    name: 'Editorial com Faixa',
    description: 'Faixa superior sutil, capítulos numerados (01, 02) e guia lateral.',
  },
];

export function IdentitySection({ document, onChange }: IdentitySectionProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const documentType: DocumentType =
    document.documentType === 'manual' ? 'manual' : 'pop';
  const isManual = documentType === 'manual';
  const layoutOptions = isManual ? MANUAL_LAYOUT_OPTIONS : POP_LAYOUT_OPTIONS;

  const handleSwitchDocumentType = (nextType: DocumentType) => {
    if (nextType === documentType) return;
    if (nextType === 'manual') {
      const nextLayout: LayoutId =
        document.layoutId === 'manual-modern' ? 'manual-modern' : 'manual-editorial';
      onChange({ documentType: 'manual', layoutId: nextLayout });
      return;
    }
    const nextLayout: LayoutId =
      document.layoutId === 'modern-cards'
        ? 'modern-cards'
        : 'classic-institutional';
    onChange({ documentType: 'pop', layoutId: nextLayout });
  };

  const handleLogoUpload = async (file: File) => {
    setLogoError(null);
    const result = await processLogoFileToBase64(file);
    if (!result.ok) {
      setLogoError(result.error);
      return;
    }
    onChange({ logoBase64: result.dataUrl });
  };

  return (
    <div className="space-y-4">
      {/* Tipo de Documento */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Modo do Documento
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleSwitchDocumentType('pop')}
            className={`flex items-start gap-2 rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
              !isManual
                ? 'border-blue-700 bg-blue-50/50 ring-1 ring-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:ring-blue-500'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600'
            }`}
          >
            <ClipboardCheck className="h-4 w-4 shrink-0 mt-0.5 text-blue-700 dark:text-blue-400" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                POP Institucional
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Auditável com código, vigência e assinaturas.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchDocumentType('manual')}
            className={`flex items-start gap-2 rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
              isManual
                ? 'border-blue-700 bg-blue-50/50 ring-1 ring-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:ring-blue-500'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0 mt-0.5 text-blue-700 dark:text-blue-400" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Manual / Guia
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Visual editorial limpo sem caixas rígidas.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Layout Visual */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Layout Visual (Template A4)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {layoutOptions.map((option) => {
            const active = document.layoutId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChange({ layoutId: option.id })}
                className={`rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-blue-700 bg-blue-50/50 ring-1 ring-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:ring-blue-500'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600'
                }`}
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {option.name}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cor Primária */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          Cor Primária Institucional
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="color"
            value={document.primaryColor}
            onChange={(e) => onChange({ primaryColor: e.target.value })}
            className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800"
            aria-label="Selecionar cor primária"
          />
          <input
            type="text"
            value={document.primaryColor}
            onChange={(e) => onChange({ primaryColor: e.target.value })}
            placeholder="#1E3A8A"
            className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="flex items-center gap-1.5">
            {PRESET_PRIMARY_COLORS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => onChange({ primaryColor: preset.hex })}
                title={preset.name}
                className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                  document.primaryColor.toLowerCase() === preset.hex.toLowerCase()
                    ? 'ring-2 ring-offset-1 ring-slate-800 dark:ring-slate-200 dark:ring-offset-slate-900 border-white'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
                style={{ backgroundColor: preset.hex }}
                aria-label={preset.name}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Logotipo Local */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          Logotipo Institucional (Upload 100% Local)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          {document.logoBase64 ? (
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/80">
              <img
                src={document.logoBase64}
                alt="Logotipo carregado"
                className="h-10 max-w-[140px] object-contain bg-white rounded p-0.5"
              />
              <button
                type="button"
                onClick={() => onChange({ logoBase64: null })}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remover
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:bg-blue-950/30 transition-colors cursor-pointer"
            >
              <ImagePlus className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              Selecionar imagem (PNG, JPG, WEBP)
            </button>
          )}
          <input
            ref={logoInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleLogoUpload(file);
                e.target.value = '';
              }
            }}
          />
        </div>
        {logoError && (
          <p className="mt-1.5 text-xs text-red-600 font-medium">{logoError}</p>
        )}
      </div>
    </div>
  );
}
