import { MANUAL_TEMPLATES, POP_TEMPLATES } from '../../src/data/templates';
import { buildSafeJsonFilename } from '../../src/utils/jsonFile';
import { popToMarkdown } from '../../src/utils/markdown';
import { errorResponse, jsonHeadResponse, jsonResponse, type PagesContext } from './_shared';

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const templateId = url.searchParams.get('id');
  const typeParam = url.searchParams.get('type');

  const allTemplates = [
    ...POP_TEMPLATES.map((t) => ({ ...t, documentType: 'pop' as const })),
    ...MANUAL_TEMPLATES.map((t) => ({ ...t, documentType: 'manual' as const })),
  ];

  if (templateId) {
    const match = allTemplates.find((t) => t.id === templateId);
    if (!match) {
      return errorResponse(
        `Modelo "${templateId}" não encontrado.`,
        404,
        allTemplates.map((t) => t.id)
      );
    }

    const document = match.create();
    const envelope = {
      schema: 'genpop.document.v1' as const,
      exportedAt: new Date().toISOString(),
      document,
    };

    return jsonResponse({
      ok: true,
      template: {
        id: match.id,
        documentType: match.documentType,
        name: match.name,
        subtitle: match.subtitle,
        badge: match.badge,
      },
      filename: buildSafeJsonFilename(document),
      envelope,
      markdown: popToMarkdown(document),
    });
  }

  if (typeParam && typeParam !== 'pop' && typeParam !== 'manual' && typeParam !== 'all') {
    return errorResponse(
      `Parâmetro "type" inválido ("${typeParam}"). Use "pop", "manual" ou "all".`,
      400,
      ['pop', 'manual', 'all']
    );
  }

  const selected =
    typeParam === 'all'
      ? allTemplates
      : typeParam === 'manual'
        ? allTemplates.filter((t) => t.documentType === 'manual')
        : allTemplates.filter((t) => t.documentType === 'pop');

  return jsonResponse({
    ok: true,
    templates: selected.map((t) => ({
      id: t.id,
      documentType: t.documentType,
      name: t.name,
      subtitle: t.subtitle,
      badge: t.badge,
    })),
  });
}

export async function onRequestHead(): Promise<Response> {
  return jsonHeadResponse();
}
