import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { POPDocument } from '../types/pop';
import { hexWithTint, isSupportedPdfLogo, normalizeHex } from './colorHelpers';
import { PdfCalloutBox, PdfRunningFooter } from './pdfShared';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 9.3,
    lineHeight: 1.5,
    color: '#0F172A',
    paddingTop: 34,
    paddingBottom: 48,
    paddingHorizontal: 38,
    backgroundColor: '#FFFFFF',
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  // Cabeçalho Editorial Aberto (zero caixas quadradas)
  masthead: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1.5,
  },
  mastheadModern: {
    marginBottom: 16,
    paddingTop: 12,
    paddingBottom: 13,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderBottomWidth: 2,
  },
  mastheadTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  logoImg: {
    maxHeight: 28,
    maxWidth: 96,
    objectFit: 'contain',
  },
  orgEyebrow: {
    fontSize: 8,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
    color: '#475569',
  },
  pillGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  typePill: {
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  versionPill: {
    borderRadius: 99,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    fontFamily: 'JetBrainsMono',
    fontSize: 7.2,
    fontWeight: 600,
    color: '#475569',
  },
  manualTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#020617',
    lineHeight: 1.2,
  },
  manualSubtitle: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: 400,
    color: '#475569',
    lineHeight: 1.4,
  },
  metaRow: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 7.8,
    color: '#64748B',
  },
  metaDot: {
    fontSize: 7.8,
    color: '#CBD5E1',
  },
  // Blocos introdutórios
  introSection: {
    marginBottom: 14,
    gap: 8,
  },
  introBlock: {
    marginBottom: 2,
  },
  introBlockModern: {
    borderLeftWidth: 2.5,
    paddingLeft: 10,
    paddingVertical: 2,
  },
  sectionEyebrow: {
    fontSize: 8.2,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  bodyText: {
    fontSize: 9.2,
    lineHeight: 1.52,
    color: '#1E293B',
  },
  prereqWrap: {
    marginBottom: 14,
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 5,
    backgroundColor: '#F8FAFC',
  },
  prereqGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 3,
  },
  prereqItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  prereqDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 99,
    marginTop: 4.5,
  },
  prereqText: {
    flex: 1,
    fontSize: 8.7,
    lineHeight: 1.42,
    color: '#334155',
  },
  // Capítulos / Seções
  chaptersHeading: {
    fontSize: 8.5,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: '#64748B',
    marginBottom: 8,
  },
  chapterItem: {
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 0.6,
    borderBottomColor: '#E2E8F0',
  },
  chapterItemLast: {
    borderBottomWidth: 0,
    marginBottom: 6,
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  chapterTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7,
  },
  chapterNumEditorial: {
    fontFamily: 'JetBrainsMono',
    fontSize: 9.5,
    fontWeight: 700,
  },
  chapterNumModern: {
    fontFamily: 'JetBrainsMono',
    fontSize: 12,
    fontWeight: 700,
    minWidth: 20,
  },
  chapterTitle: {
    flex: 1,
    fontSize: 11,
    fontWeight: 700,
    color: '#0F172A',
    lineHeight: 1.3,
  },
  chapterTagPill: {
    borderRadius: 99,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    fontSize: 7.4,
    fontWeight: 600,
    color: '#475569',
  },
  chapterModernBody: {
    borderLeftWidth: 1.5,
    paddingLeft: 10,
    marginLeft: 8,
  },
  topicList: {
    marginTop: 6,
    gap: 3,
    paddingLeft: 2,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  topicBullet: {
    fontSize: 9,
    fontWeight: 700,
    width: 10,
  },
  topicText: {
    flex: 1,
    fontSize: 8.9,
    lineHeight: 1.45,
    color: '#334155',
  },
  // Tabela limpa de FAQ / Solução de Problemas (sem linhas verticais)
  faqSection: {
    marginTop: 8,
    marginBottom: 12,
  },
  faqHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1.2,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 5,
    marginTop: 2,
  },
  faqRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.6,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 6,
  },
  faqRowLast: {
    borderBottomWidth: 0,
  },
  faqColProblem: {
    width: '32%',
    paddingRight: 8,
  },
  faqColSolution: {
    width: '44%',
    paddingRight: 8,
  },
  faqColSupport: {
    width: '24%',
  },
  faqTh: {
    fontSize: 7.8,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    color: '#475569',
  },
  faqProblemText: {
    fontSize: 8.5,
    fontWeight: 600,
    color: '#0F172A',
    lineHeight: 1.4,
  },
  faqBodyText: {
    fontSize: 8.5,
    color: '#334155',
    lineHeight: 1.4,
  },
  closingBox: {
    marginTop: 8,
    borderRadius: 5,
    padding: 10,
  },
});

export function ManualPdfLayout({ document }: { document: POPDocument }) {
  const isModern = document.layoutId === 'manual-modern';
  const accent = normalizeHex(document.primaryColor);
  const pillTint = hexWithTint(accent, 0.11);
  const bannerTint = hexWithTint(accent, 0.05);
  const guideLineTint = hexWithTint(accent, 0.32);

  const filteredPrereqs = document.prerequisites.filter((p) => p.trim());
  const introText = document.objective.trim();
  const audienceText = document.applicability.trim();
  const closingText = document.completionCriteria.trim();
  const subtitleText = (document.subtitle ?? '').trim();
  const hasLogo = isSupportedPdfLogo(document.logoBase64);
  const orgName = document.organizationName.trim();

  const metaItems = [
    document.department.trim() || null,
    document.author.trim() ? `Autor: ${document.author.trim()}` : null,
    document.code.trim() ? `Ref.: ${document.code.trim()}` : null,
  ].filter((item): item is string => Boolean(item));

  return (
    <Page size="A4" style={styles.page}>
      {isModern && (
        <View fixed style={[styles.topAccentBar, { backgroundColor: accent }]} />
      )}

      {/* Cabeçalho Editorial Aberto (sem caixas quadradas) */}
      <View
        style={
          isModern
            ? [
                styles.mastheadModern,
                { backgroundColor: bannerTint, borderBottomColor: accent },
              ]
            : [styles.masthead, { borderBottomColor: accent }]
        }
      >
        <View style={styles.mastheadTopRow}>
          <View style={styles.brandRow}>
            {hasLogo && (
              <Image src={document.logoBase64!} style={styles.logoImg} />
            )}
            {orgName ? <Text style={styles.orgEyebrow}>{orgName}</Text> : null}
          </View>

          <View style={styles.pillGroup}>
            <Text
              style={[
                styles.typePill,
                { backgroundColor: pillTint, color: accent },
              ]}
            >
              Manual
            </Text>
            <Text style={styles.versionPill}>v{document.version || '1.0'}</Text>
          </View>
        </View>

        <Text style={styles.manualTitle}>
          {document.title.trim() || 'Manual Operacional'}
        </Text>

        {subtitleText ? (
          <Text style={styles.manualSubtitle}>{subtitleText}</Text>
        ) : null}

        {metaItems.length > 0 && (
          <View style={styles.metaRow}>
            {metaItems.map((item, idx) => (
              <View key={item} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {idx > 0 && <Text style={styles.metaDot}>•</Text>}
                <Text style={styles.metaText}>{item}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Introdução e Público-alvo */}
      {(introText || audienceText) && (
        <View style={styles.introSection}>
          {introText && (
            <View
              wrap={false}
              style={
                isModern
                  ? [styles.introBlockModern, { borderLeftColor: accent }]
                  : styles.introBlock
              }
            >
              <Text style={[styles.sectionEyebrow, { color: accent }]}>
                Introdução
              </Text>
              <Text style={styles.bodyText}>{introText}</Text>
            </View>
          )}

          {audienceText && (
            <View
              wrap={false}
              style={
                isModern
                  ? [styles.introBlockModern, { borderLeftColor: guideLineTint }]
                  : styles.introBlock
              }
            >
              <Text style={[styles.sectionEyebrow, { color: accent }]}>
                Público-alvo &amp; Quando Consultar
              </Text>
              <Text style={styles.bodyText}>{audienceText}</Text>
            </View>
          )}
        </View>
      )}

      {/* Antes de Começar */}
      {filteredPrereqs.length > 0 && (
        <View wrap={false} style={styles.prereqWrap}>
          <Text style={[styles.sectionEyebrow, { color: accent }]}>
            Antes de Começar (Requisitos)
          </Text>
          <View style={styles.prereqGrid}>
            {filteredPrereqs.map((item, idx) => (
              <View key={idx} style={styles.prereqItem}>
                <View style={[styles.prereqDot, { backgroundColor: accent }]} />
                <Text style={styles.prereqText}>{item.trim()}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Capítulos / Seções do Manual */}
      {document.steps.length > 0 && (
        <View>
          <Text style={styles.chaptersHeading}>Conteúdo do Manual</Text>
          {document.steps.map((step, idx) => {
            const substeps = step.substeps.filter((s) => s.trim());
            const numLabel = String(idx + 1).padStart(2, '0');
            const isLast = idx === document.steps.length - 1;

            return (
              <View
                key={step.id}
                wrap={false}
                style={
                  isLast
                    ? [styles.chapterItem, styles.chapterItemLast]
                    : styles.chapterItem
                }
              >
                <View style={styles.chapterHeader}>
                  <View style={styles.chapterTitleRow}>
                    <Text
                      style={[
                        isModern
                          ? styles.chapterNumModern
                          : styles.chapterNumEditorial,
                        { color: accent },
                      ]}
                    >
                      {isModern ? numLabel : `${idx + 1}.`}
                    </Text>
                    <Text style={styles.chapterTitle}>
                      {step.title.trim() || `Seção ${idx + 1}`}
                    </Text>
                  </View>

                  {step.role?.trim() ? (
                    <Text style={styles.chapterTagPill}>{step.role.trim()}</Text>
                  ) : null}
                </View>

                <View
                  style={
                    isModern
                      ? [styles.chapterModernBody, { borderLeftColor: guideLineTint }]
                      : undefined
                  }
                >
                  {step.action.trim() ? (
                    <Text style={styles.bodyText}>{step.action.trim()}</Text>
                  ) : null}

                  {substeps.length > 0 && (
                    <View style={styles.topicList}>
                      {substeps.map((sub, subIdx) => (
                        <View key={subIdx} style={styles.topicRow}>
                          <Text style={[styles.topicBullet, { color: accent }]}>
                            •
                          </Text>
                          <Text style={styles.topicText}>{sub.trim()}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {step.callouts.map((callout) => (
                    <PdfCalloutBox key={callout.id} callout={callout} />
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* FAQ / Solução de Problemas */}
      {document.exceptions.length > 0 && (
        <View style={styles.faqSection}>
          <Text
            minPresenceAhead={40}
            style={[styles.sectionEyebrow, { color: accent }]}
          >
            Solução de Problemas &amp; Dúvidas Frequentes
          </Text>

          <View style={styles.faqHeaderRow}>
            <View style={styles.faqColProblem}>
              <Text style={styles.faqTh}>Cenário / Dúvida</Text>
            </View>
            <View style={styles.faqColSolution}>
              <Text style={styles.faqTh}>Como Resolver</Text>
            </View>
            <View style={styles.faqColSupport}>
              <Text style={styles.faqTh}>Suporte / Contato</Text>
            </View>
          </View>

          {document.exceptions.map((exc, idx) => {
            const isLast = idx === document.exceptions.length - 1;
            return (
              <View
                key={exc.id}
                wrap={false}
                style={isLast ? [styles.faqRow, styles.faqRowLast] : styles.faqRow}
              >
                <View style={styles.faqColProblem}>
                  <Text style={styles.faqProblemText}>
                    {exc.scenario.trim() || '—'}
                  </Text>
                </View>
                <View style={styles.faqColSolution}>
                  <Text style={styles.faqBodyText}>
                    {exc.action.trim() || '—'}
                  </Text>
                </View>
                <View style={styles.faqColSupport}>
                  <Text style={styles.faqBodyText}>
                    {exc.escalation.trim() || '—'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Encerramento / Suporte (sem bloco formal de assinaturas) */}
      {closingText ? (
        <View wrap={false} style={[styles.closingBox, { backgroundColor: bannerTint }]}>
          <Text style={[styles.sectionEyebrow, { color: accent }]}>
            Considerações Finais &amp; Suporte
          </Text>
          <Text style={styles.bodyText}>{closingText}</Text>
        </View>
      ) : null}

      <PdfRunningFooter document={document} />
    </Page>
  );
}
