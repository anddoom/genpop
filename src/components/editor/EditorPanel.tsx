import { useState } from 'react';
import {
  Building2,
  ClipboardList,
  Compass,
  ListOrdered,
  Palette,
  ShieldAlert,
} from 'lucide-react';
import type { POPDocument } from '../../types/pop';
import { AccordionSection } from './AccordionSection';
import { ContextSection } from './ContextSection';
import { ContingencySection } from './ContingencySection';
import { HeaderSection } from './HeaderSection';
import { IdentitySection } from './IdentitySection';
import { StepsSection } from './StepsSection';

interface EditorPanelProps {
  document: POPDocument;
  onChange: (patch: Partial<POPDocument>) => void;
}

type SectionKey =
  | 'identity'
  | 'header'
  | 'context'
  | 'steps'
  | 'contingency';

export function EditorPanel({ document, onChange }: EditorPanelProps) {
  const isManual = document.documentType === 'manual';
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    identity: true,
    header: true,
    context: false,
    steps: true,
    contingency: false,
  });

  const toggle = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="no-print flex h-full flex-col bg-slate-100/80 border-r border-slate-200 dark:bg-slate-950 dark:border-slate-800">
      <div className="panel-scroll flex-1 overflow-y-auto p-4 space-y-3">
        <AccordionSection
          title="1. Identidade Visual & Layout"
          subtitle="Modo (POP ou Manual), template A4, cor e logotipo"
          badge={isManual ? 'Manual' : 'POP'}
          isOpen={openSections.identity}
          onToggle={() => toggle('identity')}
          icon={<Palette className="h-4 w-4" />}
        >
          <IdentitySection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title={isManual ? '2. Capa & Informações do Manual' : '2. Cabeçalho Institucional'}
          subtitle={
            isManual
              ? 'Título, subtítulo, área, versão e autor'
              : 'Código, versão, vigência, responsáveis e classificação'
          }
          badge={
            isManual
              ? `v${document.version || '1.0'}`
              : document.code || 'Sem código'
          }
          isOpen={openSections.header}
          onToggle={() => toggle('header')}
          icon={<Building2 className="h-4 w-4" />}
        >
          <HeaderSection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title={isManual ? '3. Introdução & Requisitos' : '3. Contexto Operacional'}
          subtitle={
            isManual
              ? 'Visão geral, público-alvo e o que preparar antes'
              : 'Objetivo e aplicabilidade (opcionais) e pré-requisitos'
          }
          badge={`${document.prerequisites.length} ${isManual ? 'req' : 'pré-req'}`}
          isOpen={openSections.context}
          onToggle={() => toggle('context')}
          icon={<Compass className="h-4 w-4" />}
        >
          <ContextSection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title={isManual ? '4. Capítulos & Conteúdo' : '4. Corpo do Procedimento'}
          subtitle={
            isManual
              ? 'Seções reordenáveis, tópicos, exemplos e avisos'
              : 'Etapas sequenciais reordenáveis, subpassos e alertas'
          }
          badge={`${document.steps.length} ${isManual ? 'seção(ões)' : 'etapa(s)'}`}
          isOpen={openSections.steps}
          onToggle={() => toggle('steps')}
          icon={<ListOrdered className="h-4 w-4" />}
        >
          <StepsSection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title={isManual ? '5. FAQ & Encerramento' : '5. Contingência e Encerramento'}
          subtitle={
            isManual
              ? 'Solução de problemas frequentes e canal de suporte'
              : 'Tabela de exceções e critério de conclusão'
          }
          badge={`${document.exceptions.length} ${isManual ? 'tópico(s)' : 'cenário(s)'}`}
          isOpen={openSections.contingency}
          onToggle={() => toggle('contingency')}
          icon={<ShieldAlert className="h-4 w-4" />}
        >
          <ContingencySection document={document} onChange={onChange} />
        </AccordionSection>

        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 py-2 text-[11px] text-slate-400 dark:text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ClipboardList className="h-3.5 w-3.5" />
            Salvamento local ativo
          </span>
          <span aria-hidden="true">•</span>
          <a
            href="https://docs.pop.eipiai.uk/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            API &amp; Docs
          </a>
          <span aria-hidden="true">•</span>
          <a
            href="/api/openapi.json"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            OpenAPI
          </a>
          <span aria-hidden="true">•</span>
          <a
            href="/privacidade.html"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            Privacidade (LGPD)
          </a>
        </div>
      </div>
    </div>
  );
}
