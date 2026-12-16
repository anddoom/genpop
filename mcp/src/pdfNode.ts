import { renderToBuffer } from '@react-pdf/renderer';
import { buildPOPPdfDocument } from '../../src/pdf/POPPdfDocument.tsx';
import type { POPDocument } from '../../src/types/pop.ts';
import { ensureNodePdfFontsRegistered } from './nodeFonts.ts';

export async function renderPOPToPdfBuffer(doc: POPDocument): Promise<Buffer> {
  ensureNodePdfFontsRegistered();
  const element = buildPOPPdfDocument(doc);
  return renderToBuffer(element);
}
