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

export interface StepInput {
  id?: string;
  title?: string;
  role?: string;
  action?: string;
  content?: string;
  description?: string;
  body?: string;
  substeps?: string[];
  items?: string[];
  callouts?: Array<{
    id?: string;
    type: CalloutType;
    content?: string;
  }>;
}

export interface ExceptionInput {
  id?: string;
  scenario?: string;
  question?: string;
  problem?: string;
  q?: string;
  action?: string;
  answer?: string;
  solution?: string;
  a?: string;
  escalation?: string;
  contact?: string;
  support?: string;
}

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
  steps?: StepInput[];
  exceptions?: ExceptionInput[];
  completionCriteria?: string;
  // Aliases aceitos no modo Manual / Guia Prático
  intro?: string;
  introduction?: string;
  audience?: string;
  targetAudience?: string;
  requirements?: string[];
  chapters?: StepInput[];
  sections?: StepInput[];
  faq?: ExceptionInput[];
  troubleshooting?: ExceptionInput[];
}

export interface POPExportEnvelope {
  schema: 'genpop.document.v1';
  exportedAt: string;
  document: POPDocument;
}

const VALID_LAYOUTS = new Set<LayoutId>([
  'classic-institutional',
  'modern-cards',
  'manual-editorial',
  'manual-modern',
]);

const KNOWN_INPUT_KEYS = new Set([
  'id',
  'updatedAt',
  'schema',
  'exportedAt',
  'document',
  'templateId',
  'documentType',
  'layoutId',
  'primaryColor',
  'logoBase64',
  'organizationName',
  'code',
  'title',
  'subtitle',
  'version',
  'status',
  'effectiveDate',
  'reviewDate',
  'department',
  'author',
  'approver',
  'classification',
  'objective',
  'applicability',
  'prerequisites',
  'steps',
  'exceptions',
  'completionCriteria',
  // Aliases aceitos
  'intro',
  'introduction',
  'audience',
  'targetAudience',
  'requirements',
  'chapters',
  'sections',
  'faq',
  'troubleshooting',
]);

export function hasMinimumDocumentStructure(candidate: Record<string, unknown>): boolean {
  return (
    Boolean(candidate.templateId) ||
    typeof candidate.title === 'string' ||
    typeof candidate.code === 'string' ||
    Array.isArray(candidate.steps) ||
    Array.isArray(candidate.chapters) ||
    Array.isArray(candidate.sections)
  );
}

function normalizeStepInputList(rawList: unknown): POPDocument['steps'] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  return rawList.map((rawItem) => {
    const s = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as StepInput;
    const rawAction =
      typeof s.action === 'string'
        ? s.action
        : typeof s.content === 'string'
          ? s.content
          : typeof s.description === 'string'
            ? s.description
            : typeof s.body === 'string'
              ? s.body
              : '';
    const rawSubsteps = Array.isArray(s.substeps)
      ? s.substeps
      : Array.isArray(s.items)
        ? s.items
        : [];
    return {
      id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : createId('step'),
      title: typeof s.title === 'string' ? s.title : '',
      role: typeof s.role === 'string' ? s.role : '',
      action: rawAction,
      substeps: rawSubsteps.filter((item): item is string => typeof item === 'string'),
      callouts: Array.isArray(s.callouts)
        ? s.callouts.map((c) => ({
            id: typeof c?.id === 'string' && c.id.trim() ? c.id.trim() : createId('callout'),
            type: c.type,
            content: typeof c?.content === 'string' ? c.content : '',
          }))
        : [],
    };
  });
}

function normalizeExceptionInputList(rawList: unknown): POPDocument['exceptions'] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  return rawList.map((rawItem) => {
    const e = (rawItem && typeof rawItem === 'object' ? rawItem : {}) as ExceptionInput;
    const scenario =
      typeof e.scenario === 'string'
        ? e.scenario
        : typeof e.question === 'string'
          ? e.question
          : typeof e.problem === 'string'
            ? e.problem
            : typeof e.q === 'string'
              ? e.q
              : '';
    const action =
      typeof e.action === 'string'
        ? e.action
        : typeof e.answer === 'string'
          ? e.answer
          : typeof e.solution === 'string'
            ? e.solution
            : typeof e.a === 'string'
              ? e.a
              : '';
    const escalation =
      typeof e.escalation === 'string'
        ? e.escalation
        : typeof e.contact === 'string'
          ? e.contact
          : typeof e.support === 'string'
            ? e.support
            : '';
    return {
      id: typeof e.id === 'string' && e.id.trim() ? e.id.trim() : createId('exc'),
      scenario,
      action,
      escalation,
    };
  });
}

function resolveCandidateAndWarnings(rawCandidate: Record<string, unknown>): {
  resolved: CreatePOPInput;
  warnings: string[];
} {
  const warnings: string[] = [];

  for (const key of Object.keys(rawCandidate)) {
    if (!KNOWN_INPUT_KEYS.has(key)) {
      warnings.push(`Campo desconhecido "${key}" ignorado na normalização.`);
    }
  }

  const input = rawCandidate as CreatePOPInput;

  if (
    typeof input.primaryColor === 'string' &&
    input.primaryColor.trim() &&
    !/^#[0-9A-Fa-f]{6}$/.test(input.primaryColor.trim())
  ) {
    warnings.push(
      `Cor "${input.primaryColor}" inválida; aplicado padrão institucional #1E3A8A.`
    );
  }

  if (
    typeof input.layoutId === 'string' &&
    input.layoutId.trim() &&
    !VALID_LAYOUTS.has(input.layoutId as LayoutId)
  ) {
    warnings.push(
      `Layout "${input.layoutId}" não reconhecido; aplicado layout padrão do documento.`
    );
  }

  const resolvedObjective =
    input.objective !== undefined
      ? input.objective
      : typeof input.intro === 'string'
        ? input.intro
        : typeof input.introduction === 'string'
          ? input.introduction
          : undefined;

  const resolvedApplicability =
    input.applicability !== undefined
      ? input.applicability
      : typeof input.audience === 'string'
        ? input.audience
        : typeof input.targetAudience === 'string'
          ? input.targetAudience
          : undefined;

  const resolvedPrerequisites =
    input.prerequisites !== undefined
      ? input.prerequisites
      : Array.isArray(input.requirements)
        ? input.requirements
        : undefined;

  const rawStepsSource =
    input.steps !== undefined
      ? input.steps
      : input.chapters !== undefined
        ? input.chapters
        : input.sections;

  const rawExceptionsSource =
    input.exceptions !== undefined
      ? input.exceptions
      : input.faq !== undefined
        ? input.faq
        : input.troubleshooting;

  return {
    resolved: {
      ...input,
      ...(resolvedObjective !== undefined ? { objective: resolvedObjective } : {}),
      ...(resolvedApplicability !== undefined ? { applicability: resolvedApplicability } : {}),
      ...(resolvedPrerequisites !== undefined ? { prerequisites: resolvedPrerequisites } : {}),
      ...(rawStepsSource !== undefined ? { steps: rawStepsSource } : {}),
      ...(rawExceptionsSource !== undefined ? { exceptions: rawExceptionsSource } : {}),
    },
    warnings,
  };
}

export function createPOPFromInput(rawInput: CreatePOPInput): {
  document: POPDocument;
  envelope: POPExportEnvelope;
  filename: string;
  warnings: string[];
} {
  const { resolved: input, warnings } = resolveCandidateAndWarnings(
    rawInput as Record<string, unknown>
  );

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

  const normalizedSteps = normalizeStepInputList(input.steps);
  const normalizedExceptions = normalizeExceptionInputList(input.exceptions);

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
    ...(normalizedSteps !== undefined ? { steps: normalizedSteps } : {}),
    ...(normalizedExceptions !== undefined ? { exceptions: normalizedExceptions } : {}),
    ...(input.completionCriteria !== undefined
      ? { completionCriteria: input.completionCriteria }
      : {}),
  };

  const document = normalizePOPDocument(merged, true);
  if (!document.title.trim()) {
    warnings.push('O campo "title" está vazio.');
  }
  if (document.steps.length === 0) {
    warnings.push('O documento não possui etapas ou capítulos ("steps" / "chapters") definidos.');
  }

  const envelope: POPExportEnvelope = {
    schema: 'genpop.document.v1',
    exportedAt: new Date().toISOString(),
    document,
  };

  return {
    document,
    envelope,
    filename: buildSafeJsonFilename(document),
    warnings,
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

  if (!hasMinimumDocumentStructure(candidate)) {
    errors.push(
      'Informe ao menos um campo estrutural ("templateId", "title", "code", "steps" ou "chapters").'
    );
  }

  if (candidate.steps !== undefined && !Array.isArray(candidate.steps)) {
    errors.push('O campo "steps" deve ser um array.');
  }
  if (candidate.chapters !== undefined && !Array.isArray(candidate.chapters)) {
    errors.push('O campo "chapters" deve ser um array.');
  }
  if (candidate.sections !== undefined && !Array.isArray(candidate.sections)) {
    errors.push('O campo "sections" deve ser um array.');
  }

  if (candidate.prerequisites !== undefined && !Array.isArray(candidate.prerequisites)) {
    errors.push('O campo "prerequisites" deve ser um array de strings.');
  }
  if (candidate.requirements !== undefined && !Array.isArray(candidate.requirements)) {
    errors.push('O campo "requirements" deve ser um array de strings.');
  }

  if (candidate.exceptions !== undefined && !Array.isArray(candidate.exceptions)) {
    errors.push('O campo "exceptions" deve ser um array.');
  }
  if (candidate.faq !== undefined && !Array.isArray(candidate.faq)) {
    errors.push('O campo "faq" deve ser um array.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const { document, envelope, filename, warnings } = createPOPFromInput(
    candidate as CreatePOPInput
  );

  return {
    valid: true,
    document,
    envelope,
    filename,
    warnings,
  };
}
