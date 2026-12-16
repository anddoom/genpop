import { popToMarkdown } from '../../src/utils/markdown';
import { validatePOPPayload } from '../../src/utils/popBuilder';
import { jsonResponse, readJsonBody, type PagesContext } from './_shared';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const parsed = await readJsonBody(context.request);
  if (!parsed.ok) return parsed.response;

  const result = validatePOPPayload(parsed.data);
  if (!result.valid) {
    return jsonResponse(
      {
        ok: false,
        valid: false,
        errors: result.errors,
      },
      400
    );
  }

  return jsonResponse({
    ok: true,
    valid: true,
    filename: result.filename,
    warnings: result.warnings,
    envelope: result.envelope,
    markdown: popToMarkdown(result.document),
  });
}
