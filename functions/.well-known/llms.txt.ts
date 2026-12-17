import { CORS_HEADERS, type PagesContext } from '../api/_shared';

const FALLBACK_LLMS_TXT = `# GenPoP

> API HTTP stateless sem autenticação: gera JSON (\`genpop.document.v1\`), Markdown e PDF A4 binário direto via \`POST /api/pdf\`, além de \`openUrl\`/\`pdfUrl\` para navegador e MCP Server local (\`stdio\`). Zero armazenamento em nuvem.

- Web App: https://pop.eipiai.uk
- Documentação: https://docs.pop.eipiai.uk
- API Base URL: https://pop.eipiai.uk/api
- OpenAPI 3.1: https://pop.eipiai.uk/api/openapi.json
- Documentação Completa (Markdown): https://docs.pop.eipiai.uk/llms-full.txt
- Manifesto MCP: https://pop.eipiai.uk/.well-known/mcp.json
`;

function markdownHeaders(): Record<string, string> {
  return {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Vary': 'Accept',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    ...CORS_HEADERS,
  };
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  if (context.env?.ASSETS) {
    const assetRes = await context.env.ASSETS.fetch(new URL('/llms.txt', url.origin));
    if (assetRes.ok) {
      return new Response(assetRes.body, {
        status: 200,
        headers: markdownHeaders(),
      });
    }
  }
  return new Response(FALLBACK_LLMS_TXT, {
    status: 200,
    headers: markdownHeaders(),
  });
}

export async function onRequestHead(): Promise<Response> {
  return new Response(null, {
    status: 200,
    headers: markdownHeaders(),
  });
}
