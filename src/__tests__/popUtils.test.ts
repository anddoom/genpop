import { beforeEach, describe, expect, it } from 'vitest';
import { MANUAL_TEMPLATES, POP_TEMPLATES } from '../data/templates';
import {
  buildSafeJsonFilename,
  parsePOPFromJson,
  serializePOPToJson,
} from '../utils/jsonFile';
import { popToMarkdown } from '../utils/markdown';
import {
  STORAGE_KEY,
  clonePOPDocument,
  loadLibraryFromStorage,
  normalizePOPDocument,
  saveLibraryToStorage,
} from '../utils/storage';
import { buildShareUrls, decodeDocumentFromHash } from '../utils/urlShare';

describe('POP Templates', () => {
  it('creates valid POP documents for all 4 templates', () => {
    expect(POP_TEMPLATES).toHaveLength(4);
    const ids = new Set<string>();

    for (const tpl of POP_TEMPLATES) {
      const doc = tpl.create();
      expect(doc.id).toBeTruthy();
      expect(ids.has(doc.id)).toBe(false);
      ids.add(doc.id);
      expect(doc.steps.length).toBeGreaterThanOrEqual(1);
      expect(doc.primaryColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});

describe('JSON Backup Export & Import', () => {
  it('serializes and parses a POPDocument round-trip with a new id', () => {
    const doc = POP_TEMPLATES[1].create();
    const json = serializePOPToJson(doc);
    const parsed = parsePOPFromJson(json);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.document.code).toBe(doc.code);
    expect(parsed.document.title).toBe(doc.title);
    expect(parsed.document.steps).toHaveLength(doc.steps.length);
    expect(parsed.document.id).not.toBe(doc.id);
  });

  it('rejects malformed JSON and incompatible payloads', () => {
    const malformed = parsePOPFromJson('{ invalid json');
    expect(malformed.ok).toBe(false);

    const incompatible = parsePOPFromJson(JSON.stringify({ hello: 'world' }));
    expect(incompatible.ok).toBe(false);
  });

  it('builds sanitized .json filenames', () => {
    const doc = POP_TEMPLATES[1].create();
    doc.code = 'POP TI / 001';
    doc.version = '2.3';
    expect(buildSafeJsonFilename(doc)).toBe('POP-TI-001_v2.3.json');
  });
});

describe('LocalStorage Library & Normalization', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns starter library when localStorage is empty or corrupted', () => {
    const initial = loadLibraryFromStorage(window.localStorage);
    expect(initial.documents.length).toBe(1);
    expect(initial.activeDocumentId).toBe(initial.documents[0].id);

    window.localStorage.setItem(STORAGE_KEY, '{corrupted');
    const recovered = loadLibraryFromStorage(window.localStorage);
    expect(recovered.documents.length).toBe(1);
  });

  it('saves and reloads library state cleanly', () => {
    const first = POP_TEMPLATES[1].create();
    const second = POP_TEMPLATES[2].create();
    const saveResult = saveLibraryToStorage(
      {
        activeDocumentId: second.id,
        documents: [first, second],
      },
      window.localStorage
    );
    expect(saveResult.ok).toBe(true);

    const loaded = loadLibraryFromStorage(window.localStorage);
    expect(loaded.documents).toHaveLength(2);
    expect(loaded.activeDocumentId).toBe(second.id);
    expect(loaded.documents[1].code).toBe(second.code);
  });

  it('sanitizes invalid logo urls, colors, and clones cleanly', () => {
    const normalized = normalizePOPDocument({
      primaryColor: 'not-a-hex',
      logoBase64: 'javascript:alert(1)',
      layoutId: 'unknown' as never,
    });

    expect(normalized.primaryColor).toBe('#1E3A8A');
    expect(normalized.logoBase64).toBeNull();
    expect(normalized.layoutId).toBe('classic-institutional');

    const copy = clonePOPDocument(POP_TEMPLATES[3].create());
    expect(copy.code).toContain('-COPIA');
    expect(copy.status).toBe('Rascunho');
  });

  it('supports Manual templates, normalization, filenames, and Markdown output', () => {
    expect(MANUAL_TEMPLATES).toHaveLength(3);
    const manual = MANUAL_TEMPLATES[0].create();
    expect(manual.documentType).toBe('manual');
    expect(manual.layoutId).toBe('manual-editorial');
    expect(buildSafeJsonFilename(manual)).toBe('MANUAL-OPERACIONAL_v1.0.json');

    const normalizedManual = normalizePOPDocument({
      documentType: 'manual',
      title: 'Guia de Uso',
      subtitle: 'Resumo rápido',
      layoutId: 'classic-institutional',
    });
    expect(normalizedManual.documentType).toBe('manual');
    expect(normalizedManual.layoutId).toBe('manual-editorial');
    expect(normalizedManual.subtitle).toBe('Resumo rápido');

    const md = popToMarkdown(manual);
    expect(md).toContain('# Manual Operacional');
    expect(md).toContain('## 4. Conteúdo do Manual');

    const share = buildShareUrls(manual);
    expect(share.openUrl).toContain('#doc=');
    expect(share.pdfUrl).toContain('&export=pdf');
    const decoded = decodeDocumentFromHash(new URL(share.pdfUrl!).hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.autoExportPdf).toBe(true);
    expect(decoded?.document.title).toBe(manual.title);
    expect(decoded?.document.documentType).toBe('manual');
    expect(decodeDocumentFromHash('#doc=invalid_base64!')).toBeNull();

    // Decodificação com JSON parcial + aliases de Manual + acentuação UTF-8 sem id/updatedAt
    const partialJson = JSON.stringify({
      documentType: 'manual',
      title: 'Manual Café Rápido',
      intro: 'Preparo diário sem complicação.',
      chapters: [{ title: 'Aquecer água', content: 'Ferva a água e aguarde 30s.' }],
      faq: [{ question: 'Ficou amargo', answer: 'Reduza o tempo de extração.' }],
    });
    const utf8Bytes = new TextEncoder().encode(partialJson);
    let bin = '';
    for (const b of utf8Bytes) bin += String.fromCharCode(b);
    const partialB64Url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const decodedPartial = decodeDocumentFromHash(`#doc=${partialB64Url}&export=pdf`);
    expect(decodedPartial).not.toBeNull();
    expect(decodedPartial?.autoExportPdf).toBe(true);
    expect(decodedPartial?.document.id).toBeTruthy();
    expect(decodedPartial?.document.objective).toBe('Preparo diário sem complicação.');
    expect(decodedPartial?.document.steps[0].action).toBe('Ferva a água e aguarde 30s.');
    expect(decodedPartial?.document.exceptions[0].scenario).toBe('Ficou amargo');

    // Rejeita fragmento acima de 65.536 chars
    expect(decodeDocumentFromHash(`#doc=${'A'.repeat(65537)}`)).toBeNull();

    // Descarta logoBase64 oversized (> 32.000 chars) e SVG preservando o documento
    const oversizedLogoJson = JSON.stringify({
      title: 'Com Logo Gigante',
      logoBase64: `data:image/png;base64,${'A'.repeat(33000)}`,
    });
    const oversizedBytes = new TextEncoder().encode(oversizedLogoJson);
    let bin2 = '';
    for (const b of oversizedBytes) bin2 += String.fromCharCode(b);
    const oversizedB64 = btoa(bin2).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const decodedOversized = decodeDocumentFromHash(`#doc=${oversizedB64}`);
    expect(decodedOversized).not.toBeNull();
    expect(decodedOversized?.document.logoBase64).toBeNull();
  });
});
