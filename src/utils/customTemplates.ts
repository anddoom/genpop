import type { CustomPOPTemplate, POPDocument } from '../types/pop';
import { createId } from './id';
import { normalizePOPDocument } from './storage';

export const CUSTOM_TEMPLATES_STORAGE_KEY = 'GenPoP:customTemplates:v1';

export function loadCustomTemplates(
  storage: Storage = window.localStorage
): CustomPOPTemplate[] {
  try {
    const raw = storage.getItem(CUSTOM_TEMPLATES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CustomPOPTemplate =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          Boolean(item.snapshot)
      )
      .map((item) => ({
        id: item.id,
        name: item.name,
        subtitle: typeof item.subtitle === 'string' ? item.subtitle : '',
        badge: typeof item.badge === 'string' && item.badge ? item.badge : 'Modelo',
        createdAt:
          typeof item.createdAt === 'string'
            ? item.createdAt
            : new Date().toISOString(),
        snapshot: normalizePOPDocument(item.snapshot, false),
      }));
  } catch {
    return [];
  }
}

export function saveCustomTemplates(
  templates: CustomPOPTemplate[],
  storage: Storage = window.localStorage
): { ok: boolean; error?: string } {
  try {
    storage.setItem(CUSTOM_TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Não foi possível salvar o modelo no navegador (limite de armazenamento atingido).',
    };
  }
}

export function buildCustomTemplateFromDocument(
  doc: POPDocument,
  name: string,
  subtitle?: string
): CustomPOPTemplate {
  const cleanName = name.trim() || doc.title.trim() || 'Modelo Personalizado';
  const cleanSubtitle =
    subtitle?.trim() ||
    [
      doc.department.trim() || null,
      `${doc.steps.length} etapa(s)`,
    ]
      .filter(Boolean)
      .join(' • ');

  return {
    id: createId('tpl'),
    name: cleanName,
    subtitle: cleanSubtitle || 'Modelo criado a partir de documento existente.',
    badge: doc.code.trim() || 'Personalizado',
    createdAt: new Date().toISOString(),
    snapshot: normalizePOPDocument(structuredClone(doc), true),
  };
}

export function instantiateCustomTemplate(tpl: CustomPOPTemplate): POPDocument {
  const cloned = normalizePOPDocument(structuredClone(tpl.snapshot), true);
  return {
    ...cloned,
    id: createId('pop'),
    updatedAt: new Date().toISOString(),
    steps: cloned.steps.map((step) => ({
      ...step,
      id: createId('step'),
      callouts: step.callouts.map((c) => ({
        ...c,
        id: createId('callout'),
      })),
    })),
    exceptions: cloned.exceptions.map((exc) => ({
      ...exc,
      id: createId('exc'),
    })),
  };
}
