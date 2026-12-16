import { Document, type DocumentProps } from '@react-pdf/renderer';
import type { ReactElement } from 'react';
import type { POPDocument } from '../types/pop';
import { CardsPdfLayout } from './CardsPdfLayout';
import { ClassicPdfLayout } from './ClassicPdfLayout';
import { ManualPdfLayout } from './ManualPdfLayout';

export function buildPOPPdfDocument(
  document: POPDocument
): ReactElement<DocumentProps> {
  const isManual =
    document.documentType === 'manual' ||
    document.layoutId === 'manual-editorial' ||
    document.layoutId === 'manual-modern';

  const title =
    document.title.trim() ||
    (isManual ? 'Manual Operacional' : 'Procedimento Operacional Padrão');
  const code = document.code.trim() || (isManual ? 'Manual' : 'POP');

  return (
    <Document
      title={isManual && !document.code.trim() ? title : `${code} — ${title}`}
      author={document.author.trim() || document.organizationName.trim() || 'GenPoP'}
      subject={
        isManual
          ? `Manual (${title} v${document.version || '1.0'})`
          : `Procedimento Operacional Padrão (${code} v${document.version || '1.0'})`
      }
      creator="GenPoP"
      producer="GenPoP"
    >
      {isModernOrManualLayout(document)}
    </Document>
  );
}

function isModernOrManualLayout(document: POPDocument) {
  if (
    document.documentType === 'manual' ||
    document.layoutId === 'manual-editorial' ||
    document.layoutId === 'manual-modern'
  ) {
    return <ManualPdfLayout document={document} />;
  }
  if (document.layoutId === 'modern-cards') {
    return <CardsPdfLayout document={document} />;
  }
  return <ClassicPdfLayout document={document} />;
}
