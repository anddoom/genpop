import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { POPDocument } from '../types/pop';
import { formatDateBR } from '../utils/id';
import { hexWithTint, isSupportedPdfLogo, normalizeHex } from './colorHelpers';
import {
  PdfCalloutBox,
  PdfRunningFooter,
  PdfSignatureBlock,
} from './pdfShared';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 9.2,
    lineHeight: 1.45,
    color: '#0F172A',
    paddingTop: 26,
    paddingBottom: 46,
    paddingHorizontal: 36,
    backgroundColor: '#FFFFFF',
  },
  banner: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderLeftWidth: 5,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  bannerLeft: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  codeBadge: {
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontFamily: 'JetBrainsMono',
    fontSize: 7.5,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  statusBadge: {
    borderRadius: 3,
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 7.5,
    fontWeight: 600,
    color: '#334155',
  },
  orgLabel: {
    fontSize: 7.5,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: '#64748B',
  },
  bannerTitle: {
    marginTop: 5,
    fontSize: 12.5,
    fontWeight: 700,
    color: '#020617',
    lineHeight: 1.25,
  },
  bannerMeta: {
    marginTop: 3,
    fontSize: 8,
    color: '#475569',
  },
  logoWrap: {
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 0.75,
    borderColor: '#E2E8F0',
    padding: 5,
  },
  logoImg: {
    maxHeight: 36,
    maxWidth: 92,
    objectFit: 'contain',
  },
  contextRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  contextCard: {
    flex: 1,
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderRadius: 5,
    padding: 9,
    backgroundColor: '#FFFFFF',
  },
  cardEyebrow: {
    fontSize: 8,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  cardBody: {
    fontSize: 8.8,
    lineHeight: 1.45,
    color: '#334155',
  },
  prereqBox: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderRadius: 5,
    padding: 9,
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
  },
  prereqGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  prereqItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
  },
  prereqDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 99,
    marginTop: 4,
  },
  prereqText: {
    flex: 1,
    fontSize: 8.4,
    color: '#1E293B',
  },
  sectionHeading: {
    fontSize: 9,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
    marginTop: 2,
  },
  stepCard: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderLeftWidth: 3.5,
    borderRadius: 5,
    padding: 10,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  stepCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 0.6,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 5,
    gap: 8,
  },
  stepTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepNumBadge: {
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    fontSize: 8,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  stepTitle: {
    flex: 1,
    fontSize: 9.8,
    fontWeight: 700,
    color: '#020617',
  },
  rolePill: {
    borderRadius: 99,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 7.5,
    fontWeight: 600,
    color: '#334155',
  },
  actionLabel: {
    marginTop: 6,
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#94A3B8',
    marginBottom: 2,
  },
  actionText: {
    fontSize: 8.9,
    lineHeight: 1.45,
    color: '#1E293B',
  },
  substepBox: {
    marginTop: 6,
    borderRadius: 4,
    borderWidth: 0.6,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    padding: 7,
  },
  substepLabel: {
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#64748B',
    marginBottom: 3,
  },
  substepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  substepCode: {
    fontFamily: 'JetBrainsMono',
    fontSize: 7.8,
    fontWeight: 700,
    width: 26,
  },
  substepText: {
    flex: 1,
    fontSize: 8.4,
    color: '#334155',
  },
  tableWrap: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderBottomWidth: 0.75,
    borderBottomColor: '#CBD5E1',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.6,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  colScenario: {
    width: '32%',
    padding: 6,
  },
  colAction: {
    width: '42%',
    padding: 6,
  },
  colEscalation: {
    width: '26%',
    padding: 6,
  },
  thText: {
    fontSize: 8.2,
    fontWeight: 700,
    color: '#1E293B',
  },
  tdBold: {
    fontSize: 8.3,
    fontWeight: 600,
    color: '#0F172A',
    lineHeight: 1.4,
  },
  tdText: {
    fontSize: 8.3,
    color: '#334155',
    lineHeight: 1.4,
  },
  completionBox: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderRadius: 5,
    padding: 9,
  },
});

export function CardsPdfLayout({ document }: { document: POPDocument }) {
  const accent = normalizeHex(document.primaryColor);
  const tintBg = hexWithTint(accent, 0.06);
  const filteredPrereqs = document.prerequisites.filter((p) => p.trim());
  const objectiveText = document.objective.trim();
  const applicabilityText = document.applicability.trim();
  const completionText = document.completionCriteria.trim();

  const metaLine = [
    document.department || 'Área não especificada',
    document.effectiveDate.trim()
      ? `Vigência: ${formatDateBR(document.effectiveDate)}`
      : null,
    document.classification || 'Uso Interno',
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <Page size="A4" style={styles.page}>
      {/* Banner Institucional repetido em todas as páginas */}
      <View
        fixed
        style={[
          styles.banner,
          { borderLeftColor: accent, backgroundColor: tintBg },
        ]}
      >
        <View style={styles.bannerLeft}>
          <View style={styles.badgeRow}>
            <Text style={[styles.codeBadge, { backgroundColor: accent }]}>
              {document.code || 'POP'}
            </Text>
            <Text style={styles.statusBadge}>
              v{document.version || '1.0'} • {document.status}
            </Text>
            <Text
              style={styles.statusBadge}
              render={({ pageNumber, totalPages }) =>
                `Página ${pageNumber} de ${totalPages}`
              }
            />
            {document.organizationName.trim() ? (
              <Text style={styles.orgLabel}>
                {document.organizationName.trim()}
              </Text>
            ) : null}
          </View>
          <Text style={styles.bannerTitle}>
            {document.title.trim() || 'Procedimento Operacional Padrão'}
          </Text>
          <Text style={styles.bannerMeta}>{metaLine}</Text>
        </View>

        {isSupportedPdfLogo(document.logoBase64) ? (
          <View style={styles.logoWrap}>
            <Image src={document.logoBase64} style={styles.logoImg} />
          </View>
        ) : null}
      </View>

      {/* Cards de Contexto (opcionais) */}
      {objectiveText || applicabilityText ? (
        <View wrap={false} style={styles.contextRow}>
          {objectiveText ? (
            <View style={styles.contextCard}>
              <Text style={[styles.cardEyebrow, { color: accent }]}>
                Objetivo
              </Text>
              <Text style={styles.cardBody}>{objectiveText}</Text>
            </View>
          ) : null}
          {applicabilityText ? (
            <View style={styles.contextCard}>
              <Text style={[styles.cardEyebrow, { color: accent }]}>
                Aplicabilidade
              </Text>
              <Text style={styles.cardBody}>{applicabilityText}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Pré-requisitos */}
      {filteredPrereqs.length > 0 ? (
        <View wrap={false} style={styles.prereqBox}>
          <Text style={[styles.cardEyebrow, { color: accent }]}>
            Pré-requisitos Operacionais
          </Text>
          <View style={styles.prereqGrid}>
            {filteredPrereqs.map((item, idx) => (
              <View key={idx} style={styles.prereqItem}>
                <View style={[styles.prereqDot, { backgroundColor: accent }]} />
                <Text style={styles.prereqText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Etapas do Procedimento */}
      <Text minPresenceAhead={45} style={[styles.sectionHeading, { color: accent }]}>
        Etapas do Procedimento
      </Text>

      {document.steps.length === 0 ? (
        <Text style={[styles.cardBody, { marginBottom: 10, color: '#64748B' }]}>
          Nenhuma etapa definida.
        </Text>
      ) : (
        document.steps.map((step, index) => {
          const substeps = step.substeps.filter((s) => s.trim());
          const keepTogether =
            substeps.length <= 6 &&
            step.action.length <= 800 &&
            step.callouts.length <= 3;

          return (
            <View
              key={step.id}
              wrap={!keepTogether}
              style={[styles.stepCard, { borderLeftColor: accent }]}
            >
              <View minPresenceAhead={40} style={styles.stepCardHeader}>
                <View style={styles.stepTitleWrap}>
                  <Text style={[styles.stepNumBadge, { backgroundColor: accent }]}>
                    {index + 1}
                  </Text>
                  <Text style={styles.stepTitle}>
                    {step.title.trim() || `Etapa ${index + 1}`}
                  </Text>
                </View>
                {step.role?.trim() ? (
                  <Text style={styles.rolePill}>{step.role.trim()}</Text>
                ) : null}
              </View>

              {step.action.trim() ? (
                <View>
                  <Text style={styles.actionLabel}>Ação</Text>
                  <Text style={styles.actionText}>{step.action.trim()}</Text>
                </View>
              ) : null}

              {substeps.length > 0 ? (
                <View style={styles.substepBox}>
                  <Text style={styles.substepLabel}>Subpassos de Conferência</Text>
                  {substeps.map((sub, subIdx) => (
                    <View key={subIdx} wrap={false} style={styles.substepRow}>
                      <Text style={[styles.substepCode, { color: accent }]}>
                        {index + 1}.{subIdx + 1}
                      </Text>
                      <Text style={styles.substepText}>{sub}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {step.callouts.map((callout) => (
                <PdfCalloutBox key={callout.id} callout={callout} />
              ))}
            </View>
          );
        })
      )}

      {/* Contingência */}
      {document.exceptions.length > 0 ? (
        <View>
          <Text
            minPresenceAhead={45}
            style={[styles.sectionHeading, { color: accent }]}
          >
            Contingência & Escalonamento
          </Text>
          <View style={styles.tableWrap}>
            <View wrap={false} minPresenceAhead={30} style={styles.tableHeader}>
              <View style={styles.colScenario}>
                <Text style={styles.thText}>Cenário de Erro</Text>
              </View>
              <View style={styles.colAction}>
                <Text style={styles.thText}>Conduta Recomendada</Text>
              </View>
              <View style={styles.colEscalation}>
                <Text style={styles.thText}>Escalonamento</Text>
              </View>
            </View>
            {document.exceptions.map((exc, idx) => (
              <View
                key={exc.id}
                wrap={false}
                style={[
                  styles.tableRow,
                  idx === document.exceptions.length - 1
                    ? styles.tableRowLast
                    : {},
                ]}
              >
                <View style={styles.colScenario}>
                  <Text style={styles.tdBold}>{exc.scenario || '—'}</Text>
                </View>
                <View style={styles.colAction}>
                  <Text style={styles.tdText}>{exc.action || '—'}</Text>
                </View>
                <View style={styles.colEscalation}>
                  <Text style={styles.tdText}>{exc.escalation || '—'}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Critério de Conclusão */}
      {completionText ? (
        <View
          wrap={false}
          style={[styles.completionBox, { backgroundColor: tintBg }]}
        >
          <Text style={[styles.cardEyebrow, { color: accent }]}>
            Critério de Conclusão e Evidências
          </Text>
          <Text style={styles.cardBody}>{completionText}</Text>
        </View>
      ) : null}

      <PdfSignatureBlock document={document} />
      <PdfRunningFooter document={document} />
    </Page>
  );
}
