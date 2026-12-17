import openApiSpec from '../../public/openapi.json';
import { jsonHeadResponse, jsonResponse } from './_shared';

export async function onRequestGet(): Promise<Response> {
  return jsonResponse({
    ok: true,
    service: 'genpop-api',
    apiVersion: openApiSpec.info.version,
    schema: 'genpop.document.v1',
    stateless: true,
    description:
      'API HTTP stateless sem autenticação: gera JSON (genpop.document.v1), Markdown e PDF A4 binário direto via POST /api/pdf.',
    docs: 'https://docs.pop.eipiai.uk',
    llmsTxt: 'https://docs.pop.eipiai.uk/llms.txt',
    llmsFullTxt: 'https://docs.pop.eipiai.uk/llms-full.txt',
    openapi: 'https://pop.eipiai.uk/api/openapi.json',
    openapiActions: 'https://pop.eipiai.uk/api/openapi-actions.json',
    mcpDiscovery: 'https://pop.eipiai.uk/.well-known/mcp.json',
    endpoints: {
      health: 'GET /api/health',
      templates: 'GET /api/templates?type=pop|manual|all&id=<templateId>',
      createPopOrManual: 'POST /api/pop',
      renderPdfBinary: 'POST /api/pdf',
      validate: 'POST /api/validate',
      openapi: 'GET /api/openapi.json',
      openapiActions: 'GET /api/openapi-actions.json',
    },
  });
}

export async function onRequestHead(): Promise<Response> {
  return jsonHeadResponse();
}
