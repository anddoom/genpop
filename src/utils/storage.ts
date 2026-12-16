import { createTIInfraPOP } from '../data/templates';
import type {
  CalloutType,
  DocumentStatus,
  DocumentType,
  LayoutId,
  POPDocument,
  POPLibraryState,
} from '../types/pop';
import { createId } from './id';

export const STORAGE_KEY = 'GenPoP:library:v1';

const POP_LAYOUTS: LayoutId[] = ['classic-institutional', 'modern-cards'];
const MANUAL_LAYOUTS: LayoutId[] = ['manual-editorial', 'manual-modern'];
const VALID_LAYOUTS: LayoutId[] = [...POP_LAYOUTS, ...MANUAL_LAYOUTS];

const VALID_DOCUMENT_TYPES: DocumentType[] = ['pop', 'manual'];

const VALID_STATUSES: DocumentStatus[] = [
  'Rascunho',
  'Em Revisão',
  'Vigente',
  'Obsoleto',
];

const VALID_CALLOUT_TYPES: CalloutType[] = ['warning', 'example', 'tip'];

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value);
}

export function normalizePOPDocument(raw: Partial<POPDocument>, forceNewId = false): POPDocument {
  const nowIso = new Date().toISOString();
  const documentType: DocumentType = VALID_DOCUMENT_TYPES.includes(
    raw.documentType as DocumentType
  )
    ? (raw.documentType as DocumentType)
    : 'pop';

  const rawLayout = VALID_LAYOUTS.includes(raw.layoutId as LayoutId)
    ? (raw.layoutId as LayoutId)
    : undefined;

  let layoutId: LayoutId;
  if (documentType === 'manual') {
    layoutId =
      rawLayout && MANUAL_LAYOUTS.includes(rawLayout)
        ? rawLayout
        : 'manual-editorial';
  } else {
    layoutId =
      rawLayout && POP_LAYOUTS.includes(rawLayout)
        ? rawLayout
        : 'classic-institutional';
  }

  const status = VALID_STATUSES.includes(raw.status as DocumentStatus)
    ? (raw.status as DocumentStatus)
    : 'Rascunho';

  const logoBase64 =
    typeof raw.logoBase64 === 'string' && raw.logoBase64.startsWith('data:image/')
      ? raw.logoBase64
      : null;

  return {
    id: !forceNewId && typeof raw.id === 'string' && raw.id.trim() ? raw.id : createId('pop'),
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : nowIso,
    documentType,
    layoutId,
    primaryColor: isHexColor(raw.primaryColor) ? raw.primaryColor : '#1E3A8A',
    logoBase64,
    organizationName:
      typeof raw.organizationName === 'string' ? raw.organizationName : '',
    code:
      typeof raw.code === 'string'
        ? raw.code
        : documentType === 'manual'
          ? ''
          : 'POP-001',
    title:
      typeof raw.title === 'string'
        ? raw.title
        : documentType === 'manual'
          ? 'Manual Operacional'
          : 'Procedimento Operacional Padrão',
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle : '',
    version: typeof raw.version === 'string' ? raw.version : '1.0',
    status,
    effectiveDate:
      typeof raw.effectiveDate === 'string' ? raw.effectiveDate : '',
    reviewDate:
      typeof raw.reviewDate === 'string' ? raw.reviewDate : '',
    department: typeof raw.department === 'string' ? raw.department : '',
    author: typeof raw.author === 'string' ? raw.author : '',
    approver: typeof raw.approver === 'string' ? raw.approver : '',
    classification:
      typeof raw.classification === 'string' ? raw.classification : 'Uso Interno',
    objective: typeof raw.objective === 'string' ? raw.objective : '',
    applicability: typeof raw.applicability === 'string' ? raw.applicability : '',
    prerequisites: Array.isArray(raw.prerequisites)
      ? raw.prerequisites.filter((item): item is string => typeof item === 'string')
      : [],
    steps: Array.isArray(raw.steps)
      ? raw.steps.map((step) => ({
          id: typeof step?.id === 'string' && step.id ? step.id : createId('step'),
          title: typeof step?.title === 'string' ? step.title : '',
          role: typeof step?.role === 'string' ? step.role : '',
          action: typeof step?.action === 'string' ? step.action : '',
          substeps: Array.isArray(step?.substeps)
            ? step.substeps.filter((s): s is string => typeof s === 'string')
            : [],
          callouts: Array.isArray(step?.callouts)
            ? step.callouts.map((c) => ({
                id: typeof c?.id === 'string' && c.id ? c.id : createId('callout'),
                type: VALID_CALLOUT_TYPES.includes(c?.type as CalloutType)
                  ? (c.type as CalloutType)
                  : 'tip',
                content: typeof c?.content === 'string' ? c.content : '',
              }))
            : [],
        }))
      : [],
    exceptions: Array.isArray(raw.exceptions)
      ? raw.exceptions.map((ex) => ({
          id: typeof ex?.id === 'string' && ex.id ? ex.id : createId('exc'),
          scenario: typeof ex?.scenario === 'string' ? ex.scenario : '',
          action: typeof ex?.action === 'string' ? ex.action : '',
          escalation: typeof ex?.escalation === 'string' ? ex.escalation : '',
        }))
      : [],
    completionCriteria:
      typeof raw.completionCriteria === 'string' ? raw.completionCriteria : '',
  };
}

export function createInitialLibraryState(): POPLibraryState {
  const starter = createTIInfraPOP();
  return {
    activeDocumentId: starter.id,
    documents: [starter],
  };
}

export function loadLibraryFromStorage(storage: Storage = window.localStorage): POPLibraryState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialLibraryState();
    }
    const parsed = JSON.parse(raw) as Partial<POPLibraryState>;
    if (!parsed || !Array.isArray(parsed.documents) || parsed.documents.length === 0) {
      return createInitialLibraryState();
    }
    const documents = parsed.documents.map((doc) => normalizePOPDocument(doc));
    const hasActive = documents.some((doc) => doc.id === parsed.activeDocumentId);
    return {
      activeDocumentId: hasActive ? (parsed.activeDocumentId as string) : documents[0].id,
      documents,
    };
  } catch {
    return createInitialLibraryState();
  }
}

export function saveLibraryToStorage(
  state: POPLibraryState,
  storage: Storage = window.localStorage
): { ok: boolean; error?: string } {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Não foi possível salvar no navegador (limite de armazenamento atingido). Exporte o backup .json.',
    };
  }
}

export function clonePOPDocument(doc: POPDocument): POPDocument {
  const isManual = doc.documentType === 'manual';
  const nextCode = doc.code
    ? `${doc.code}-COPIA`
    : isManual
      ? ''
      : 'POP-COPIA';

  return normalizePOPDocument(
    {
      ...structuredClone(doc),
      code: nextCode,
      title: doc.title ? `${doc.title} (Cópia)` : isManual ? 'Cópia de Manual' : 'Cópia de POP',
      status: 'Rascunho',
      updatedAt: new Date().toISOString(),
    },
    true
  );
}
