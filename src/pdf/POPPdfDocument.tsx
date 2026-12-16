import { Document, type DocumentProps } from '@react-pdf/renderer';
import type { ReactElement } from 'react';
import type { POPDocument } from '../types/pop';
import { CardsPdfLayout } from './CardsPdfLayout';
import { ClassicPdfLayout } from './ClassicPdfLayout';

export function buildPOPPdfDocument(
  document: POPDocument
): ReactElement<DocumentProps> {
  const title = document.title.trim() || 'Procedimento Operacional Padrão';
  const code = document.code.trim() || 'POP';

  return (
    <Document
      title={`${code} — ${title}`}
      author={document.author.trim() || document.organizationName.trim() || 'GenPoP'}
      subject={`Procedimento Operacional Padrão (${code} v${document.version || '1.0'})`}
      creator="GenPoP"
      producer="GenPoP"
    >
      {document.layoutId === 'modern-cards' ? (
        <CardsPdfLayout document={document} />
      ) : (
        <ClassicPdfLayout document={document} />
      )}
    </Document>
  );
}
