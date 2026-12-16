import { popToMarkdown } from '../../src/utils/markdown';
import { createPOPFromInput, type CreatePOPInput } from '../../src/utils/popBuilder';
import {
  errorResponse,
  jsonResponse,
  readJsonBody,
  type PagesContext,
} from './_shared';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const parsed = await readJsonBody(context.request);
  if (!parsed.ok) return parsed.response;

  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    return errorResponse('Envie um objeto JSON com os dados do POP.', 400);
  }

  const input = parsed.data as CreatePOPInput;
  if (
    !input.templateId &&
    typeof input.title !== 'string' &&
    typeof input.code !== 'string' &&
    !Array.isArray(input.steps)
  ) {
    return errorResponse(
      'Informe ao menos "templateId", "title", "code" ou "steps".',
      400
    );
  }

  const { document, envelope, filename } = createPOPFromInput(input);
  const url = new URL(context.request.url);
  const asDownload = url.searchParams.get('download') === 'true';

  if (asDownload) {
    return jsonResponse(envelope, 200, {
      'Content-Disposition': `attachment; filename="${filename}"`,
    });
  }

  return jsonResponse({
    ok: true,
    filename,
    schema: envelope.schema,
    envelope,
    markdown: popToMarkdown(document),
  });
}
