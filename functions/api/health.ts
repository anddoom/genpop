import openApiSpec from '../../public/openapi.json';
import { jsonHeadResponse, jsonResponse } from './_shared';

function buildHealthPayload() {
  return {
    ok: true,
    service: 'genpop-api',
    apiVersion: openApiSpec.info.version,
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
  };
}

export async function onRequestGet(): Promise<Response> {
  return jsonResponse(buildHealthPayload());
}

export async function onRequestHead(): Promise<Response> {
  return jsonHeadResponse();
}
