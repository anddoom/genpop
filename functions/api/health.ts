import { jsonResponse } from './_shared';

export async function onRequestGet(): Promise<Response> {
  return jsonResponse({
    ok: true,
    service: 'genpop-api',
    schema: 'genpop.document.v1',
    stateless: true,
    docs: 'https://docs.pop.eipiai.uk',
    llmsTxt: 'https://docs.pop.eipiai.uk/llms.txt',
    openapi: 'https://pop.eipiai.uk/api/openapi.json',
    mcpDiscovery: 'https://pop.eipiai.uk/.well-known/mcp.json',
    endpoints: [
      'GET /api/health',
      'GET /api/templates',
      'POST /api/pop',
      'POST /api/pdf',
      'POST /api/validate',
      'GET /api/openapi.json',
    ],
  });
}
