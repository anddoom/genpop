import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { POPDocument } from '../types/pop';
import { formatDateBR } from '../utils/id';
import { isSupportedPdfLogo, normalizeHex } from './colorHelpers';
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
  headerBox: {
    borderWidth: 1.2,
    borderColor: '#334155',
    marginBottom: 14,
    flexDirection: 'row',
  },
  headerLeft: {
    width: '24%',
    borderRightWidth: 1,
    borderRightColor: '#334155',
    padding: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  logoImg: {
    maxHeight: 38,
    maxWidth: 96,
    objectFit: 'contain',
    marginBottom: 4,
  },
  logoFallback: {
    width: 28,
    height: 28,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoFallbackText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 700,
  },
  orgName: {
    fontSize: 7.5,
    fontWeight: 700,
    textTransform: 'uppercase',
    textAlign: 'center',
    color: '#334155',
  },
  headerCenter: {
    width: '49%',
    borderRightWidth: 1,
    borderRightColor: '#334155',
    paddingVertical: 7,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyebrow: {
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  docTitle: {
    marginTop: 3,
    fontSize: 11.5,
    fontWeight: 700,
    textAlign: 'center',
    color: '#020617',
    lineHeight: 1.25,
  },
  deptText: {
    marginTop: 3,
    fontSize: 8,
    fontWeight: 500,
    textAlign: 'center',
    color: '#475569',
  },
  headerRight: {
    width: '27%',
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderBottomWidth: 0.6,
    borderBottomColor: '#CBD5E1',
  },
  metaRowLast: {
    borderBottomWidth: 0,
  },
  metaKey: {
    fontSize: 7.5,
    fontWeight: 600,
    color: '#475569',
  },
  metaVal: {
    fontSize: 7.5,
    fontWeight: 600,
    color: '#0F172A',
  },
  metaValMono: {
    fontFamily: 'JetBrainsMono',
    fontSize: 7.5,
    fontWeight: 700,
    color: '#0F172A',
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    borderBottomWidth: 1.5,
    paddingBottom: 2.5,
    fontSize: 9.5,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 9,
    lineHeight: 1.48,
    color: '#1E293B',
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 3,
    paddingLeft: 4,
  },
  bulletDot: {
    width: 10,
    fontSize: 9,
    fontWeight: 700,
    color: '#334155',
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    color: '#1E293B',
  },
  stepBlock: {
    borderBottomWidth: 0.75,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 8,
    marginBottom: 8,
  },
  stepBlockLast: {
    borderBottomWidth: 0,
    marginBottom: 0,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  stepTitle: {
    flex: 1,
    fontSize: 9.5,
    fontWeight: 700,
    color: '#020617',
  },
  roleBadge: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    borderRadius: 2,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    fontSize: 7.5,
    fontWeight: 600,
    color: '#334155',
  },
  stepAction: {
    marginTop: 4,
    fontSize: 9,
    lineHeight: 1.48,
    color: '#1E293B',
  },
  substepList: {
    marginTop: 5,
    paddingLeft: 8,
  },
  substepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2.5,
  },
  substepCode: {
    fontFamily: 'JetBrainsMono',
    fontSize: 8,
    fontWeight: 600,
    color: '#64748B',
    width: 28,
  },
  substepText: {
    flex: 1,
    fontSize: 8.6,
    color: '#1E293B',
  },
  table: {
    borderWidth: 0.75,
    borderColor: '#94A3B8',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderBottomWidth: 0.75,
    borderBottomColor: '#94A3B8',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.6,
    borderBottomColor: '#CBD5E1',
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  colScenario: {
    width: '32%',
    padding: 5,
    borderRightWidth: 0.6,
    borderRightColor: '#CBD5E1',
  },
  colAction: {
    width: '42%',
    padding: 5,
    borderRightWidth: 0.6,
    borderRightColor: '#CBD5E1',
  },
  colEscalation: {
    width: '26%',
    padding: 5,
  },
  thText: {
    fontSize: 8.2,
    fontWeight: 700,
    color: '#0F172A',
  },
  tdText: {
    fontSize: 8.3,
    lineHeight: 1.4,
    color: '#1E293B',
  },
  tdBold: {
    fontSize: 8.3,
    fontWeight: 600,
    lineHeight: 1.4,
    color: '#0F172A',
  },
});

export function ClassicPdfLayout({ document }: { document: POPDocument }) {
  const accent = normalizeHex(document.primaryColor);
  const filteredPrereqs = document.prerequisites.filter((p) => p.trim());
  const objectiveText = document.objective.trim();
  const applicabilityText = document.applicability.trim();
  const completionText = document.completionCriteria.trim();

  let sectionCounter = 1;
  const objectiveNum = objectiveText ? sectionCounter++ : null;
  const applicabilityNum = applicabilityText ? sectionCounter++ : null;
  const prereqsNum = filteredPrereqs.length > 0 ? sectionCounter++ : null;
  const procedureNum = sectionCounter++;
  const exceptionsNum = document.exceptions.length > 0 ? sectionCounter++ : null;
  const completionNum = completionText ? sectionCounter++ : null;

  const orgNameText = document.organizationName.trim();

  return (
    <Page size="A4" style={styles.page}>
      {/* Cabeçalho ISO completo repetido em todas as páginas */}
      <View fixed style={styles.headerBox}>
        <View style={styles.headerLeft}>
          {isSupportedPdfLogo(document.logoBase64) ? (
            <Image
              src={document.logoBase64}
              style={[
                styles.logoImg,
                !orgNameText ? { marginBottom: 0 } : {},
              ]}
            />
          ) : (
            <View
              style={[
                styles.logoFallback,
                { backgroundColor: accent },
                !orgNameText ? { marginBottom: 0 } : {},
              ]}
            >
              <Text style={styles.logoFallbackText}>POP</Text>
            </View>
          )}
          {orgNameText ? (
            <Text style={styles.orgName}>{orgNameText}</Text>
          ) : null}
        </View>

        <View style={styles.headerCenter}>
          <Text style={[styles.eyebrow, { color: accent }]}>
            Procedimento Operacional Padrão
          </Text>
          <Text style={styles.docTitle}>
            {document.title.trim() || 'Procedimento Sem Título'}
          </Text>
          <Text style={styles.deptText}>
            Área Responsável: {document.department.trim() || '—'}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>Código:</Text>
            <Text style={styles.metaValMono}>{document.code || '—'}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>Versão:</Text>
            <Text style={styles.metaVal}>{document.version || '1.0'}</Text>
          </View>
          {document.effectiveDate.trim() ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>Vigência:</Text>
              <Text style={styles.metaVal}>
                {formatDateBR(document.effectiveDate)}
              </Text>
            </View>
          ) : null}
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>Status:</Text>
            <Text style={[styles.metaVal, { color: accent }]}>
              {document.status}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>Classe:</Text>
            <Text style={styles.metaVal}>
              {document.classification || 'Uso Interno'}
            </Text>
          </View>
          <View style={[styles.metaRow, styles.metaRowLast]}>
            <Text style={styles.metaKey}>Página:</Text>
            <Text
              style={styles.metaVal}
              render={({ pageNumber, totalPages }) =>
                `${pageNumber} de ${totalPages}`
              }
            />
          </View>
        </View>
      </View>

      {/* Objetivo */}
      {objectiveText ? (
        <View style={styles.section}>
          <Text
            minPresenceAhead={36}
            style={[
              styles.sectionTitle,
              { borderBottomColor: accent, color: accent },
            ]}
          >
            {objectiveNum}. Objetivo
          </Text>
          <Text style={styles.paragraph}>{objectiveText}</Text>
        </View>
      ) : null}

      {/* Aplicabilidade */}
      {applicabilityText ? (
        <View style={styles.section}>
          <Text
            minPresenceAhead={36}
            style={[
              styles.sectionTitle,
              { borderBottomColor: accent, color: accent },
            ]}
          >
            {applicabilityNum}. Aplicabilidade e Responsabilidades
          </Text>
          <Text style={styles.paragraph}>{applicabilityText}</Text>
        </View>
      ) : null}

      {/* Pré-requisitos */}
      {filteredPrereqs.length > 0 ? (
        <View style={styles.section}>
          <Text
            minPresenceAhead={36}
            style={[
              styles.sectionTitle,
              { borderBottomColor: accent, color: accent },
            ]}
          >
            {prereqsNum}. Pré-requisitos e Condições Iniciais
          </Text>
          {filteredPrereqs.map((item, idx) => (
            <View key={idx} wrap={false} style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•</Text>
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Procedimento */}
      <View style={styles.section}>
        <Text
          minPresenceAhead={45}
          style={[
            styles.sectionTitle,
            { borderBottomColor: accent, color: accent },
          ]}
        >
          {procedureNum}. Descrição do Procedimento
        </Text>

        {document.steps.length === 0 ? (
          <Text style={[styles.paragraph, { color: '#64748B' }]}>
            Nenhuma etapa definida.
          </Text>
        ) : (
          document.steps.map((step, index) => {
            const stepPrefix = `${procedureNum}.${index + 1}`;
            const substeps = step.substeps.filter((s) => s.trim());
            const isLast = index === document.steps.length - 1;
            const keepTogether =
              substeps.length <= 6 &&
              step.action.length <= 800 &&
              step.callouts.length <= 3;

            return (
              <View
                key={step.id}
                wrap={!keepTogether}
                style={[styles.stepBlock, isLast ? styles.stepBlockLast : {}]}
              >
                <View minPresenceAhead={40} style={styles.stepHeader}>
                  <Text style={styles.stepTitle}>
                    <Text style={{ color: accent }}>{stepPrefix} </Text>
                    {step.title.trim() || `Etapa ${index + 1}`}
                  </Text>
                  {step.role?.trim() ? (
                    <Text style={styles.roleBadge}>
                      Responsável: {step.role.trim()}
                    </Text>
                  ) : null}
                </View>

                {step.action.trim() ? (
                  <Text style={styles.stepAction}>{step.action.trim()}</Text>
                ) : null}

                {substeps.length > 0 ? (
                  <View style={styles.substepList}>
                    {substeps.map((sub, subIdx) => (
                      <View key={subIdx} wrap={false} style={styles.substepRow}>
                        <Text style={styles.substepCode}>
                          {stepPrefix}.{subIdx + 1}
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
      </View>

      {/* Contingências */}
      {document.exceptions.length > 0 ? (
        <View style={styles.section}>
          <Text
            minPresenceAhead={45}
            style={[
              styles.sectionTitle,
              { borderBottomColor: accent, color: accent },
            ]}
          >
            {exceptionsNum}. Contingências e Tratamento de Exceções
          </Text>
          <View style={styles.table}>
            <View wrap={false} minPresenceAhead={30} style={styles.tableHeader}>
              <View style={styles.colScenario}>
                <Text style={styles.thText}>Cenário / Falha</Text>
              </View>
              <View style={styles.colAction}>
                <Text style={styles.thText}>Ação Imediata</Text>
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
                  idx === document.exceptions.length - 1 ? styles.tableRowLast : {},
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
        <View wrap={false} style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { borderBottomColor: accent, color: accent },
            ]}
          >
            {completionNum}. Critério de Conclusão e Evidências
          </Text>
          <Text style={styles.paragraph}>{completionText}</Text>
        </View>
      ) : null}

      <PdfSignatureBlock document={document} />
      <PdfRunningFooter document={document} />
    </Page>
  );
}
