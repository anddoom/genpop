import { POP_TEMPLATES } from '../../src/data/templates';
import { buildSafeJsonFilename } from '../../src/utils/jsonFile';
import { popToMarkdown } from '../../src/utils/markdown';
import { errorResponse, jsonResponse, type PagesContext } from './_shared';

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const templateId = url.searchParams.get('id');

  if (templateId) {
    const match = POP_TEMPLATES.find((t) => t.id === templateId);
    if (!match) {
      return errorResponse(
        `Modelo "${templateId}" não encontrado.`,
        404,
        POP_TEMPLATES.map((t) => t.id)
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
        name: match.name,
        subtitle: match.subtitle,
        badge: match.badge,
      },
      filename: buildSafeJsonFilename(document),
      envelope,
      markdown: popToMarkdown(document),
    });
  }

  return jsonResponse({
    ok: true,
    templates: POP_TEMPLATES.map((t) => ({
      id: t.id,
      name: t.name,
      subtitle: t.subtitle,
      badge: t.badge,
    })),
  });
}
