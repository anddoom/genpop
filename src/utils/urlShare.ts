import type { POPDocument } from '../types/pop';
import { normalizePOPDocument } from './storage';

const MAX_SHARE_HASH_CHARS = 12000;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64Url: string): Uint8Array {
  const padded =
    b64Url.replace(/-/g, '+').replace(/_/g, '/') +
    '==='.slice((b64Url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeDocumentToBase64Url(doc: POPDocument): string {
  const json = JSON.stringify(doc);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function buildShareUrls(
  doc: POPDocument,
  origin = 'https://pop.eipiai.uk'
): { openUrl?: string; pdfUrl?: string } {
  try {
    const encoded = encodeDocumentToBase64Url(doc);
    if (!encoded || encoded.length > MAX_SHARE_HASH_CHARS) {
      return {};
    }
    const base = `${origin.replace(/\/+$/, '')}/#doc=${encoded}`;
    return {
      openUrl: base,
      pdfUrl: `${base}&export=pdf`,
    };
  } catch {
    return {};
  }
}

export function decodeDocumentFromHash(hash: string): {
  document: POPDocument;
  autoExportPdf: boolean;
} | null {
  if (!hash || !hash.includes('doc=')) return null;
  try {
    const params = new URLSearchParams(hash.replace(/^#/, ''));
    const encoded = params.get('doc');
    if (!encoded) return null;

    const bytes = base64UrlToBytes(encoded.trim());
    const jsonText = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }

    const maybeEnvelope = parsed as { document?: unknown };
    const candidate =
      maybeEnvelope.document && typeof maybeEnvelope.document === 'object'
        ? (maybeEnvelope.document as Partial<POPDocument>)
        : (parsed as Partial<POPDocument>);

    if (
      typeof candidate.title !== 'string' &&
      typeof candidate.code !== 'string' &&
      !Array.isArray(candidate.steps)
    ) {
      return null;
    }

    return {
      document: normalizePOPDocument(candidate, true),
      autoExportPdf: params.get('export') === 'pdf',
    };
  } catch {
    return null;
  }
}
