import { renderLightweightPdf } from '../../src/pdf/lightweightPdf';
import { buildSafeFilename } from '../../src/utils/jsonFile';
import { popToMarkdown } from '../../src/utils/markdown';
import {
  createPOPFromInput,
  hasMinimumDocumentStructure,
  type CreatePOPInput,
} from '../../src/utils/popBuilder';
import { buildShareUrls } from '../../src/utils/urlShare';
import {
  CORS_HEADERS,
  buildWarningsHeader,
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
      ? (rawBody.document as Record<string, unknown>)
      : (rawBody as Record<string, unknown>);

  if (!hasMinimumDocumentStructure(candidate)) {
    return errorResponse(
      'Informe ao menos "templateId", "title", "code", "steps" ou "chapters".',
      400
    );
  }

  const { document, envelope, filename, warnings } = createPOPFromInput(
    candidate as CreatePOPInput
  );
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
        ...buildWarningsHeader(warnings),
        ...CORS_HEADERS,
      },
    });
  }

  if (asDownload) {
    return jsonResponse(envelope, 200, {
      'Content-Disposition': `attachment; filename="${filename}"`,
      ...buildWarningsHeader(warnings),
    });
  }

  const share = buildShareUrls(document);
  const finalWarnings = [...warnings];
  if (!share.openUrl) {
    finalWarnings.push(
      'Documento excedeu 12.000 caracteres em #doc=; openUrl e pdfUrl foram omitidos (use POST /api/pdf ou Abrir Arquivo .json).'
    );
  }

  return jsonResponse({
    ok: true,
    filename,
    schema: envelope.schema,
    warnings: finalWarnings,
    ...share,
    envelope,
    markdown: popToMarkdown(document),
  });
}
