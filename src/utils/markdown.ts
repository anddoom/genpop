import type { POPDocument } from '../types/pop';
import { formatDateBR } from './id';

export function popToMarkdown(doc: POPDocument): string {
  const isManual = doc.documentType === 'manual';
  const lines: string[] = [];
  const code = doc.code.trim() || (isManual ? '' : 'POP');
  const title =
    doc.title.trim() ||
    (isManual ? 'Manual Operacional' : 'Procedimento Operacional Padrão');

  lines.push(code ? `# ${code} — ${title}` : `# ${title}`);
  if (isManual && doc.subtitle?.trim()) {
    lines.push(`_${doc.subtitle.trim()}_`);
  }
  lines.push('');

  const meta: string[] = isManual
    ? [`**Tipo:** Manual`, `**Versão:** ${doc.version || '1.0'}`]
    : [
        `**Versão:** ${doc.version || '1.0'}`,
        `**Status:** ${doc.status}`,
        `**Classificação:** ${doc.classification || 'Uso Interno'}`,
      ];
  if (doc.organizationName.trim()) {
    meta.push(`**Organização:** ${doc.organizationName.trim()}`);
  }
  if (doc.department.trim()) {
    meta.push(`**${isManual ? 'Área' : 'Departamento'}:** ${doc.department.trim()}`);
  }
  if (!isManual && doc.effectiveDate.trim()) {
    meta.push(`**Vigência:** ${formatDateBR(doc.effectiveDate)}`);
  }
  if (!isManual && doc.reviewDate.trim()) {
    meta.push(`**Próxima Revisão:** ${formatDateBR(doc.reviewDate)}`);
  }
  if (doc.author.trim()) {
    meta.push(`**${isManual ? 'Autor' : 'Elaborado por'}:** ${doc.author.trim()}`);
  }
  if (!isManual && doc.approver.trim()) {
    meta.push(`**Aprovado por:** ${doc.approver.trim()}`);
  }

  lines.push(meta.join(' | '));
  lines.push('');

  let sec = 1;
  if (doc.objective.trim()) {
    lines.push(`## ${sec++}. ${isManual ? 'Introdução' : 'Objetivo'}`);
    lines.push(doc.objective.trim());
    lines.push('');
  }

  if (doc.applicability.trim()) {
    lines.push(`## ${sec++}. ${isManual ? 'Público-alvo' : 'Aplicabilidade'}`);
    lines.push(doc.applicability.trim());
    lines.push('');
  }

  const prereqs = doc.prerequisites.filter((p) => p.trim());
  if (prereqs.length > 0) {
    lines.push(`## ${sec++}. ${isManual ? 'Antes de Começar' : 'Pré-requisitos'}`);
    for (const item of prereqs) {
      lines.push(`- ${item.trim()}`);
    }
    lines.push('');
  }

  const procNum = sec++;
  lines.push(`## ${procNum}. ${isManual ? 'Conteúdo do Manual' : 'Procedimento'}`);
  if (doc.steps.length === 0) {
    lines.push(isManual ? '_Nenhuma seção definida._' : '_Nenhuma etapa definida._');
    lines.push('');
  } else {
    doc.steps.forEach((step, idx) => {
      const prefix = `${procNum}.${idx + 1}`;
      const roleSuffix = step.role?.trim() ? ` _(${step.role.trim()})_` : '';
      lines.push(
        `### ${prefix} ${step.title.trim() || `${isManual ? 'Seção' : 'Etapa'} ${idx + 1}`}${roleSuffix}`
      );
      if (step.action.trim()) {
        lines.push(step.action.trim());
      }
      const substeps = step.substeps.filter((s) => s.trim());
      if (substeps.length > 0) {
        substeps.forEach((sub, subIdx) => {
          lines.push(`${subIdx + 1}. ${sub.trim()}`);
        });
      }
      for (const callout of step.callouts) {
        if (!callout.content.trim()) continue;
        if (callout.type === 'warning') {
          lines.push(`> **Ponto de Atenção:** ${callout.content.trim()}`);
        } else if (callout.type === 'example') {
          lines.push('```text');
          lines.push(callout.content.trim());
          lines.push('```');
        } else {
          lines.push(`> **Dica Operacional:** ${callout.content.trim()}`);
        }
      }
      lines.push('');
    });
  }

  if (doc.exceptions.length > 0) {
    lines.push(
      `## ${sec++}. ${isManual ? 'Solução de Problemas & FAQ' : 'Contingências e Tratamento de Exceções'}`
    );
    lines.push(
      isManual
        ? '| Cenário / Dúvida | Como Resolver | Suporte / Contato |'
        : '| Cenário / Falha | Ação Imediata | Escalonamento |'
    );
    lines.push('| --- | --- | --- |');
    for (const exc of doc.exceptions) {
      const esc = (v: string) => (v.trim() || '—').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
      lines.push(`| ${esc(exc.scenario)} | ${esc(exc.action)} | ${esc(exc.escalation)} |`);
    }
    lines.push('');
  }

  if (doc.completionCriteria.trim()) {
    lines.push(
      `## ${sec++}. ${isManual ? 'Considerações Finais & Suporte' : 'Critério de Conclusão e Evidências'}`
    );
    lines.push(doc.completionCriteria.trim());
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}
