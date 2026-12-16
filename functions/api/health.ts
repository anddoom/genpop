import { jsonResponse } from './_shared';

export async function onRequestGet(): Promise<Response> {
  return jsonResponse({
    ok: true,
    service: 'genpop-api',
    schema: 'genpop.document.v1',
    stateless: true,
    endpoints: [
      'GET /api/health',
      'GET /api/templates',
      'POST /api/pop',
      'POST /api/validate',
    ],
  });
}
