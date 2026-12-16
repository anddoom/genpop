export type DocumentType = 'pop' | 'manual';

export type LayoutId =
  | 'classic-institutional'
  | 'modern-cards'
  | 'manual-editorial'
  | 'manual-modern';

export type DocumentStatus = 'Rascunho' | 'Em Revisão' | 'Vigente' | 'Obsoleto';

export type CalloutType = 'warning' | 'example' | 'tip';

export interface StepCallout {
  id: string;
  type: CalloutType;
  content: string;
}

export interface StepBlock {
  id: string;
  title: string;
  role?: string;
  action: string;
  substeps: string[];
  callouts: StepCallout[];
}

export interface ExceptionItem {
  id: string;
  scenario: string;
  action: string;
  escalation: string;
}

export interface POPDocument {
  id: string;
  updatedAt: string;
  documentType?: DocumentType;

  // 1. Identidade & Estilo
  layoutId: LayoutId;
  primaryColor: string;
  logoBase64: string | null;

  // 2. Cabeçalho Institucional / Editorial
  organizationName: string;
  code: string;
  title: string;
  subtitle?: string;
  version: string;
  status: DocumentStatus;
  effectiveDate: string;
  reviewDate: string;
  department: string;
  author: string;
  approver: string;
  classification: string;

  // 3. Contexto Operacional
  objective: string;
  applicability: string;
  prerequisites: string[];

  // 4. Corpo do Procedimento
  steps: StepBlock[];

  // 5. Contingência e Encerramento
  exceptions: ExceptionItem[];
  completionCriteria: string;
}

export type TemplateId = 'blank' | 'ti-infra' | 'admin-rh' | 'operacoes-atendimento';

export type ManualTemplateId = 'manual-blank' | 'manual-sistema' | 'manual-onboarding';

export interface POPTemplateOption {
  id: TemplateId;
  name: string;
  subtitle: string;
  badge: string;
  create: () => POPDocument;
}

export interface ManualTemplateOption {
  id: ManualTemplateId;
  name: string;
  subtitle: string;
  badge: string;
  create: () => POPDocument;
}

export interface CustomPOPTemplate {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  createdAt: string;
  snapshot: POPDocument;
}

export interface POPLibraryState {
  activeDocumentId: string;
  documents: POPDocument[];
}
