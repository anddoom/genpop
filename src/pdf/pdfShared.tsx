import { StyleSheet, Text, View } from '@react-pdf/renderer';
import type { POPDocument, StepCallout } from '../types/pop';
import { formatDateBR } from '../utils/id';

const sharedStyles = StyleSheet.create({
  calloutBase: {
    marginTop: 6,
    borderLeftWidth: 3,
    borderRadius: 3,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  calloutWarning: {
    borderLeftColor: '#D97706',
    backgroundColor: '#FFFBEB',
  },
  calloutExample: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderLeftWidth: 3,
    borderLeftColor: '#334155',
    backgroundColor: '#F8FAFC',
  },
  calloutTip: {
    borderLeftColor: '#0284C7',
    backgroundColor: '#F0F9FF',
  },
  calloutLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  calloutText: {
    fontSize: 8.8,
    lineHeight: 1.45,
    color: '#1E293B',
  },
  calloutMono: {
    fontFamily: 'JetBrainsMono',
    fontSize: 8.2,
    lineHeight: 1.4,
    color: '#0F172A',
  },
  sigContainer: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 14,
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderRadius: 4,
    padding: 10,
    backgroundColor: '#F8FAFC',
  },
  sigCol: {
    flex: 1,
  },
  sigLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#64748B',
  },
  sigName: {
    marginTop: 3,
    fontSize: 9,
    fontWeight: 600,
    color: '#0F172A',
  },
  sigLine: {
    marginTop: 12,
    borderTopWidth: 0.75,
    borderTopStyle: 'dashed',
    borderTopColor: '#94A3B8',
    paddingTop: 3,
    fontSize: 7.5,
    color: '#64748B',
  },
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 36,
    right: 36,
    borderTopWidth: 0.75,
    borderTopColor: '#CBD5E1',
    paddingTop: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 7.5,
    color: '#64748B',
  },
});

export function PdfCalloutBox({ callout }: { callout: StepCallout }) {
  const text = callout.content.trim();
  if (!text) return null;

  if (callout.type === 'warning') {
    return (
      <View wrap={false} style={[sharedStyles.calloutBase, sharedStyles.calloutWarning]}>
        <Text style={[sharedStyles.calloutLabel, { color: '#92400E' }]}>
          Ponto de Atenção
        </Text>
        <Text style={[sharedStyles.calloutText, { color: '#451A03' }]}>{text}</Text>
      </View>
    );
  }

  if (callout.type === 'example') {
    return (
      <View wrap={false} style={[sharedStyles.calloutBase, sharedStyles.calloutExample]}>
        <Text style={[sharedStyles.calloutLabel, { color: '#475569' }]}>
          Exemplo Prático / Comando
        </Text>
        <Text style={sharedStyles.calloutMono}>{text}</Text>
      </View>
    );
  }

  return (
    <View wrap={false} style={[sharedStyles.calloutBase, sharedStyles.calloutTip]}>
      <Text style={[sharedStyles.calloutLabel, { color: '#075985' }]}>
        Dica Operacional
      </Text>
      <Text style={[sharedStyles.calloutText, { color: '#0C4A6E' }]}>{text}</Text>
    </View>
  );
}

export function PdfSignatureBlock({ document }: { document: POPDocument }) {
  const effectiveLabel = document.effectiveDate.trim()
    ? `Vigência: ${formatDateBR(document.effectiveDate)}`
    : 'Assinatura / Data';
  const reviewLabel = document.reviewDate.trim()
    ? `Próxima Revisão: ${formatDateBR(document.reviewDate)}`
    : 'Assinatura / Data';

  return (
    <View wrap={false} style={sharedStyles.sigContainer}>
      <View style={sharedStyles.sigCol}>
        <Text style={sharedStyles.sigLabel}>Elaborado por</Text>
        <Text style={sharedStyles.sigName}>{document.author.trim() || '—'}</Text>
        <Text style={sharedStyles.sigLine}>{effectiveLabel}</Text>
      </View>
      <View style={sharedStyles.sigCol}>
        <Text style={sharedStyles.sigLabel}>Aprovado por</Text>
        <Text style={sharedStyles.sigName}>{document.approver.trim() || '—'}</Text>
        <Text style={sharedStyles.sigLine}>{reviewLabel}</Text>
      </View>
    </View>
  );
}

export function PdfRunningFooter({ document }: { document: POPDocument }) {
  const isManual = document.documentType === 'manual';

  if (isManual) {
    const leftParts = [
      document.title.trim() || 'Manual Operacional',
      document.code.trim() || null,
      `v${document.version || '1.0'}`,
    ].filter(Boolean);

    return (
      <View fixed style={sharedStyles.footer}>
        <Text style={sharedStyles.footerText}>{leftParts.join(' • ')}</Text>
        <Text
          style={sharedStyles.footerText}
          render={({ pageNumber, totalPages }) =>
            `Página ${pageNumber} de ${totalPages}`
          }
        />
      </View>
    );
  }

  const dateParts: string[] = [];
  if (document.effectiveDate.trim()) {
    dateParts.push(`Vigência: ${formatDateBR(document.effectiveDate)}`);
  }
  if (document.reviewDate.trim()) {
    dateParts.push(`Revisão: ${formatDateBR(document.reviewDate)}`);
  }
  const rightMeta = dateParts.join(' | ');

  return (
    <View fixed style={sharedStyles.footer}>
      <Text style={sharedStyles.footerText}>
        {document.code || 'POP'} • v{document.version || '1.0'} •{' '}
        {document.classification || 'Uso Interno'}
      </Text>
      <Text
        style={sharedStyles.footerText}
        render={({ pageNumber, totalPages }) =>
          rightMeta
            ? `${rightMeta} • Página ${pageNumber} de ${totalPages}`
            : `Página ${pageNumber} de ${totalPages}`
        }
      />
    </View>
  );
}
