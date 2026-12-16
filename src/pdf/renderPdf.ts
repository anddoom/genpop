import { pdf } from '@react-pdf/renderer';
import type { POPDocument } from '../types/pop';
import { buildSafeFilename } from '../utils/jsonFile';
import { isSupportedPdfLogo } from './colorHelpers';
import { ensurePdfFontsRegistered } from './fonts';
import { buildPOPPdfDocument } from './POPPdfDocument';

async function convertDataUrlToPng(dataUrl: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, img.width);
      canvas.height = Math.max(1, img.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export async function prepareDocumentForPdf(doc: POPDocument): Promise<POPDocument> {
  if (!doc.logoBase64 || isSupportedPdfLogo(doc.logoBase64)) {
    return doc;
  }
  const pngLogo = await convertDataUrlToPng(doc.logoBase64);
  return { ...doc, logoBase64: pngLogo };
}

export async function generatePOPPdfBlob(doc: POPDocument): Promise<Blob> {
  ensurePdfFontsRegistered();
  const safeDoc = await prepareDocumentForPdf(doc);
  return pdf(buildPOPPdfDocument(safeDoc)).toBlob();
}

export function buildSafePdfFilename(doc: POPDocument): string {
  return buildSafeFilename(doc, 'pdf');
}

export async function downloadPOPAsPdf(doc: POPDocument): Promise<void> {
  const blob = await generatePOPPdfBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildSafePdfFilename(doc);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
