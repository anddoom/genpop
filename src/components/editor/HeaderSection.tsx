import type { DocumentStatus, POPDocument } from '../../types/pop';

interface HeaderSectionProps {
  document: POPDocument;
  onChange: (patch: Partial<POPDocument>) => void;
}

const STATUS_OPTIONS: DocumentStatus[] = [
  'Rascunho',
  'Em Revisão',
  'Vigente',
  'Obsoleto',
];

const CLASSIFICATION_OPTIONS = [
  'Uso Interno',
  'Confidencial',
  'Restrito',
  'Público',
];

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';
const labelClass =
  'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1';

export function HeaderSection({ document, onChange }: HeaderSectionProps) {
  const isManual = document.documentType === 'manual';

  if (isManual) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className={labelClass}>Título do Manual</label>
          <input
            type="text"
            data-editor-field="true"
            value={document.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Ex: Manual do Usuário — Portal de Atendimento"
            className={`${inputClass} py-2`}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>
            Subtítulo / Resumo{' '}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              (Opcional)
            </span>
          </label>
          <input
            type="text"
            data-editor-field="true"
            value={document.subtitle ?? ''}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            placeholder="Ex: Guia prático de utilização, fluxos diários e boas práticas"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Organização / Marca{' '}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              (Opcional)
            </span>
          </label>
          <input
            type="text"
            data-editor-field="true"
            value={document.organizationName}
            onChange={(e) => onChange({ organizationName: e.target.value })}
            placeholder="Nome da empresa ou projeto"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Área / Categoria</label>
          <input
            type="text"
            data-editor-field="true"
            value={document.department}
            onChange={(e) => onChange({ department: e.target.value })}
            placeholder="Ex: Produto & Suporte"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Autor / Equipe</label>
          <input
            type="text"
            data-editor-field="true"
            value={document.author}
            onChange={(e) => onChange({ author: e.target.value })}
            placeholder="Ex: Time de Operações"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelClass}>Versão</label>
            <input
              type="text"
              value={document.version}
              onChange={(e) => onChange({ version: e.target.value })}
              placeholder="1.0"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              Código{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">
                (Opcional)
              </span>
            </label>
            <input
              type="text"
              data-editor-field="true"
              value={document.code}
              onChange={(e) => onChange({ code: e.target.value })}
              placeholder="Ex: MAN-01"
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="sm:col-span-2">
        <label className={labelClass}>Título do Procedimento (POP)</label>
        <input
          type="text"
          data-editor-field="true"
          value={document.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Ex: Provisionamento de Acessos e Rotina de Backup"
          className={`${inputClass} py-2`}
        />
      </div>

      <div>
        <label className={labelClass}>Código do Documento</label>
        <input
          type="text"
          data-editor-field="true"
          value={document.code}
          onChange={(e) => onChange({ code: e.target.value })}
          placeholder="Ex: POP-TI-001"
          className={`${inputClass} font-mono`}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={labelClass}>Versão</label>
          <input
            type="text"
            value={document.version}
            onChange={(e) => onChange({ version: e.target.value })}
            placeholder="1.0"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select
            value={document.status}
            onChange={(e) =>
              onChange({ status: e.target.value as DocumentStatus })
            }
            className={inputClass}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Organização / Empresa</label>
        <input
          type="text"
          data-editor-field="true"
          value={document.organizationName}
          onChange={(e) => onChange({ organizationName: e.target.value })}
          placeholder="Nome da instituição"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Departamento / Área</label>
        <input
          type="text"
          data-editor-field="true"
          value={document.department}
          onChange={(e) => onChange({ department: e.target.value })}
          placeholder="Ex: Infraestrutura de TI"
          className={inputClass}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Data de Vigência <span className="font-normal text-slate-500 dark:text-slate-400">(Opcional)</span>
          </label>
          {document.effectiveDate && (
            <button
              type="button"
              onClick={() => onChange({ effectiveDate: '' })}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>
        <input
          type="date"
          value={document.effectiveDate}
          onChange={(e) => onChange({ effectiveDate: e.target.value })}
          className={inputClass}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Próxima Revisão <span className="font-normal text-slate-500 dark:text-slate-400">(Opcional)</span>
          </label>
          {document.reviewDate && (
            <button
              type="button"
              onClick={() => onChange({ reviewDate: '' })}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>
        <input
          type="date"
          value={document.reviewDate}
          onChange={(e) => onChange({ reviewDate: e.target.value })}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Elaborado por (Autor)</label>
        <input
          type="text"
          data-editor-field="true"
          value={document.author}
          onChange={(e) => onChange({ author: e.target.value })}
          placeholder="Nome e cargo"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Aprovado por</label>
        <input
          type="text"
          data-editor-field="true"
          value={document.approver}
          onChange={(e) => onChange({ approver: e.target.value })}
          placeholder="Nome e cargo do aprovador"
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass}>Classificação da Informação</label>
        <div className="flex flex-wrap gap-1.5">
          {CLASSIFICATION_OPTIONS.map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => onChange({ classification: cls })}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                document.classification === cls
                  ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
