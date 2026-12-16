import type { POPDocument } from '../types/pop';
import { normalizePOPDocument } from './storage';

const EXPORT_SCHEMA = 'genpop.document.v1';

interface ExportEnvelope {
  schema: string;
  exportedAt: string;
  document: POPDocument;
}

export function buildSafeFilename(doc: POPDocument, extension: string): string {
  const isManual = doc.documentType === 'manual';
  const rawBase =
    (doc.code || '').trim() ||
    (isManual ? (doc.title || 'MANUAL').trim() : 'POP');
  const safeBase = rawBase
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toUpperCase();
  const safeVersion = (doc.version || '1.0').replace(/[^a-zA-Z0-9._-]+/g, '');
  const fallback = isManual ? 'MANUAL' : 'POP';
  return `${safeBase || fallback}_v${safeVersion || '1.0'}.${extension}`;
}

export function buildSafeJsonFilename(doc: POPDocument): string {
  return buildSafeFilename(doc, 'json');
}

export function serializePOPToJson(doc: POPDocument): string {
  const payload: ExportEnvelope = {
    schema: EXPORT_SCHEMA,
    exportedAt: new Date().toISOString(),
    document: doc,
  };
  return JSON.stringify(payload, null, 2);
}

export function parsePOPFromJson(jsonText: string): {
  ok: true;
  document: POPDocument;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'O arquivo não contém um objeto JSON válido.' };
    }

    const maybeEnvelope = parsed as Partial<ExportEnvelope>;
    const rawDoc =
      maybeEnvelope.document && typeof maybeEnvelope.document === 'object'
        ? maybeEnvelope.document
        : (parsed as Partial<POPDocument>);

    if (
      typeof rawDoc.title !== 'string' &&
      typeof rawDoc.code !== 'string' &&
      !Array.isArray(rawDoc.steps)
    ) {
      return {
        ok: false,
        error: 'Arquivo JSON incompatível: campos essenciais do POP não foram encontrados.',
      };
    }

    const normalized = normalizePOPDocument(rawDoc, true);
    return { ok: true, document: normalized };
  } catch {
    return {
      ok: false,
      error: 'Falha ao ler o arquivo. Verifique se trata-se de um JSON válido.',
    };
  }
}

export function downloadPOPAsJson(doc: POPDocument): void {
  const json = serializePOPToJson(doc);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildSafeJsonFilename(doc);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
