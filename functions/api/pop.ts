import { renderLightweightPdf } from '../../src/pdf/lightweightPdf';
import { buildSafeFilename } from '../../src/utils/jsonFile';
import { popToMarkdown } from '../../src/utils/markdown';
import { createPOPFromInput, type CreatePOPInput } from '../../src/utils/popBuilder';
import { buildShareUrls } from '../../src/utils/urlShare';
import {
  CORS_HEADERS,
  errorResponse,
  jsonResponse,
  readJsonBody,
  type PagesContext,
} from './_shared';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const parsed = await readJsonBody(context.request);
  if (!parsed.ok) return parsed.response;

  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    return errorResponse('Envie um objeto JSON com os dados do POP ou Manual.', 400);
  }

  const rawBody = parsed.data as { document?: unknown } & CreatePOPInput;
  const candidate =
    rawBody.document && typeof rawBody.document === 'object'
      ? (rawBody.document as CreatePOPInput)
      : rawBody;

  if (
    !candidate.templateId &&
    typeof candidate.title !== 'string' &&
    typeof candidate.code !== 'string' &&
    !Array.isArray(candidate.steps)
  ) {
    return errorResponse(
      'Informe ao menos "templateId", "title", "code" ou "steps".',
      400
    );
  }

  const { document, envelope, filename } = createPOPFromInput(candidate);
  const url = new URL(context.request.url);
  const format = url.searchParams.get('format');
  const asDownload = url.searchParams.get('download') === 'true';

  if (format === 'pdf') {
    const pdfBytes = renderLightweightPdf(document);
    const pdfFilename = buildSafeFilename(document, 'pdf');
    return new Response(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${asDownload ? 'attachment' : 'inline'}; filename="${pdfFilename}"`,
        'Cache-Control': 'no-store',
        ...CORS_HEADERS,
      },
    });
  }

  if (asDownload) {
    return jsonResponse(envelope, 200, {
      'Content-Disposition': `attachment; filename="${filename}"`,
    });
  }

  const share = buildShareUrls(document);

  return jsonResponse({
    ok: true,
    filename,
    schema: envelope.schema,
    ...share,
    envelope,
    markdown: popToMarkdown(document),
  });
}
