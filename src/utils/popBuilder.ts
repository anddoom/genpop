import { MANUAL_TEMPLATES, POP_TEMPLATES } from '../data/templates';
import type {
  CalloutType,
  DocumentStatus,
  DocumentType,
  LayoutId,
  ManualTemplateId,
  POPDocument,
  TemplateId,
} from '../types/pop';
import { createId } from './id';
import { buildSafeJsonFilename } from './jsonFile';
import { normalizePOPDocument } from './storage';

export interface CreatePOPInput {
  templateId?: TemplateId | ManualTemplateId;
  documentType?: DocumentType;
  layoutId?: LayoutId;
  primaryColor?: string;
  logoBase64?: string | null;
  organizationName?: string;
  code?: string;
  title?: string;
  subtitle?: string;
  version?: string;
  status?: DocumentStatus;
  effectiveDate?: string;
  reviewDate?: string;
  department?: string;
  author?: string;
  approver?: string;
  classification?: string;
  objective?: string;
  applicability?: string;
  prerequisites?: string[];
  steps?: Array<{
    id?: string;
    title: string;
    role?: string;
    action: string;
    substeps?: string[];
    callouts?: Array<{
      id?: string;
      type: CalloutType;
      content: string;
    }>;
  }>;
  exceptions?: Array<{
    id?: string;
    scenario: string;
    action: string;
    escalation: string;
  }>;
  completionCriteria?: string;
}

export interface POPExportEnvelope {
  schema: 'genpop.document.v1';
  exportedAt: string;
  document: POPDocument;
}

export function createPOPFromInput(input: CreatePOPInput): {
  document: POPDocument;
  envelope: POPExportEnvelope;
  filename: string;
} {
  const allTemplates = [...POP_TEMPLATES, ...MANUAL_TEMPLATES];
  const baseTpl = input.templateId
    ? allTemplates.find((t) => t.id === input.templateId)?.create()
    : undefined;

  const isManual = input.documentType === 'manual';

  const baseRaw: Partial<POPDocument> = baseTpl
    ? {
        ...baseTpl,
        effectiveDate: input.effectiveDate ?? baseTpl.effectiveDate,
        reviewDate: input.reviewDate ?? baseTpl.reviewDate,
      }
    : {
        documentType: isManual ? 'manual' : 'pop',
        layoutId: isManual ? 'manual-editorial' : 'classic-institutional',
        primaryColor: '#1E3A8A',
        logoBase64: null,
        organizationName: '',
        code: isManual ? '' : 'POP-001',
        title: isManual ? 'Manual Operacional' : 'Procedimento Operacional Padrão',
        subtitle: '',
        version: '1.0',
        status: 'Rascunho',
        effectiveDate: '',
        reviewDate: '',
        department: '',
        author: '',
        approver: '',
        classification: 'Uso Interno',
        objective: '',
        applicability: '',
        prerequisites: [],
        steps: [],
        exceptions: [],
        completionCriteria: '',
      };

  const merged: Partial<POPDocument> = {
    ...baseRaw,
    ...(input.documentType !== undefined ? { documentType: input.documentType } : {}),
    ...(input.layoutId !== undefined ? { layoutId: input.layoutId } : {}),
    ...(input.primaryColor !== undefined ? { primaryColor: input.primaryColor } : {}),
    ...(input.logoBase64 !== undefined ? { logoBase64: input.logoBase64 } : {}),
    ...(input.organizationName !== undefined
      ? { organizationName: input.organizationName }
      : {}),
    ...(input.code !== undefined ? { code: input.code } : {}),
    ...(input.title !== undefined ? { title: input.title } : {}),
    ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
    ...(input.version !== undefined ? { version: input.version } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.effectiveDate !== undefined ? { effectiveDate: input.effectiveDate } : {}),
    ...(input.reviewDate !== undefined ? { reviewDate: input.reviewDate } : {}),
    ...(input.department !== undefined ? { department: input.department } : {}),
    ...(input.author !== undefined ? { author: input.author } : {}),
    ...(input.approver !== undefined ? { approver: input.approver } : {}),
    ...(input.classification !== undefined
      ? { classification: input.classification }
      : {}),
    ...(input.objective !== undefined ? { objective: input.objective } : {}),
    ...(input.applicability !== undefined ? { applicability: input.applicability } : {}),
    ...(input.prerequisites !== undefined ? { prerequisites: input.prerequisites } : {}),
    ...(input.steps !== undefined
      ? {
          steps: input.steps.map((s) => ({
            id: s.id?.trim() || createId('step'),
            title: s.title ?? '',
            role: s.role ?? '',
            action: s.action ?? '',
            substeps: Array.isArray(s.substeps) ? s.substeps : [],
            callouts: Array.isArray(s.callouts)
              ? s.callouts.map((c) => ({
                  id: c.id?.trim() || createId('callout'),
                  type: c.type,
                  content: c.content ?? '',
                }))
              : [],
          })),
        }
      : {}),
    ...(input.exceptions !== undefined
      ? {
          exceptions: input.exceptions.map((e) => ({
            id: e.id?.trim() || createId('exc'),
            scenario: e.scenario ?? '',
            action: e.action ?? '',
            escalation: e.escalation ?? '',
          })),
        }
      : {}),
    ...(input.completionCriteria !== undefined
      ? { completionCriteria: input.completionCriteria }
      : {}),
  };

  const document = normalizePOPDocument(merged, true);
  const envelope: POPExportEnvelope = {
    schema: 'genpop.document.v1',
    exportedAt: new Date().toISOString(),
    document,
  };

  return {
    document,
    envelope,
    filename: buildSafeJsonFilename(document),
  };
}

export function validatePOPPayload(rawPayload: unknown):
  | {
      valid: true;
      document: POPDocument;
      envelope: POPExportEnvelope;
      filename: string;
      warnings: string[];
    }
  | {
      valid: false;
      errors: string[];
    } {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return {
      valid: false,
      errors: ['O payload deve ser um objeto JSON válido.'],
    };
  }

  const maybeEnvelope = rawPayload as {
    schema?: unknown;
    document?: unknown;
  };
  const candidate =
    maybeEnvelope.document && typeof maybeEnvelope.document === 'object'
      ? (maybeEnvelope.document as Record<string, unknown>)
      : (rawPayload as Record<string, unknown>);

  const errors: string[] = [];
  const warnings: string[] = [];

  if (
    typeof candidate.title !== 'string' &&
    typeof candidate.code !== 'string' &&
    !Array.isArray(candidate.steps)
  ) {
    errors.push(
      'Informe ao menos um campo estrutural do POP ("title", "code" ou "steps").'
    );
  }

  if (candidate.steps !== undefined && !Array.isArray(candidate.steps)) {
    errors.push('O campo "steps" deve ser um array.');
  }

  if (candidate.prerequisites !== undefined && !Array.isArray(candidate.prerequisites)) {
    errors.push('O campo "prerequisites" deve ser um array de strings.');
  }

  if (candidate.exceptions !== undefined && !Array.isArray(candidate.exceptions)) {
    errors.push('O campo "exceptions" deve ser um array.');
  }

  if (
    typeof candidate.primaryColor === 'string' &&
    candidate.primaryColor.trim() &&
    !/^#[0-9A-Fa-f]{6}$/.test(candidate.primaryColor.trim())
  ) {
    warnings.push(
      `Cor "${candidate.primaryColor}" inválida; aplicado padrão institucional #1E3A8A.`
    );
  }

  if (
    typeof candidate.layoutId === 'string' &&
    candidate.layoutId !== 'classic-institutional' &&
    candidate.layoutId !== 'modern-cards' &&
    candidate.layoutId !== 'manual-editorial' &&
    candidate.layoutId !== 'manual-modern'
  ) {
    warnings.push(
      `Layout "${candidate.layoutId}" não reconhecido; aplicado layout padrão do documento.`
    );
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const document = normalizePOPDocument(candidate as Partial<POPDocument>, true);
  if (!document.title.trim()) {
    warnings.push('O campo "title" está vazio.');
  }
  if (document.steps.length === 0) {
    warnings.push('O POP não possui etapas ("steps") definidas.');
  }

  const envelope: POPExportEnvelope = {
    schema: 'genpop.document.v1',
    exportedAt: new Date().toISOString(),
    document,
  };

  return {
    valid: true,
    document,
    envelope,
    filename: buildSafeJsonFilename(document),
    warnings,
  };
}
