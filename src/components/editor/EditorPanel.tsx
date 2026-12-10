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
          subtitle="Template A4, cor institucional e logotipo"
          isOpen={openSections.identity}
          onToggle={() => toggle('identity')}
          icon={<Palette className="h-4 w-4" />}
        >
          <IdentitySection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title="2. Cabeçalho Institucional"
          subtitle="Código, versão, vigência, responsáveis e classificação"
          badge={document.code || 'Sem código'}
          isOpen={openSections.header}
          onToggle={() => toggle('header')}
          icon={<Building2 className="h-4 w-4" />}
        >
          <HeaderSection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title="3. Contexto Operacional"
          subtitle="Objetivo e aplicabilidade (opcionais) e pré-requisitos"
          badge={`${document.prerequisites.length} pré-req`}
          isOpen={openSections.context}
          onToggle={() => toggle('context')}
          icon={<Compass className="h-4 w-4" />}
        >
          <ContextSection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title="4. Corpo do Procedimento"
          subtitle="Etapas sequenciais reordenáveis, subpassos e alertas"
          badge={`${document.steps.length} etapa(s)`}
          isOpen={openSections.steps}
          onToggle={() => toggle('steps')}
          icon={<ListOrdered className="h-4 w-4" />}
        >
          <StepsSection document={document} onChange={onChange} />
        </AccordionSection>

        <AccordionSection
          title="5. Contingência e Encerramento"
          subtitle="Tabela de exceções e critério de conclusão"
          badge={`${document.exceptions.length} cenário(s)`}
          isOpen={openSections.contingency}
          onToggle={() => toggle('contingency')}
          icon={<ShieldAlert className="h-4 w-4" />}
        >
          <ContingencySection document={document} onChange={onChange} />
        </AccordionSection>

        <div className="flex items-center justify-center gap-1.5 py-2 text-[11px] text-slate-400 dark:text-slate-500">
          <ClipboardList className="h-3.5 w-3.5" />
          <span>Salvamento automático local ativo no navegador</span>
        </div>
      </div>
    </div>
  );
}
