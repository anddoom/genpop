import { describe, expect, it } from 'vitest';
import { onRequest as docsMiddleware } from '../../docs/functions/_middleware';
import { onRequest as rootMiddleware } from '../../functions/_middleware';
import { onRequestGet as mcpDiscoveryGet } from '../../functions/.well-known/mcp.json';
import { onRequest as middleware } from '../../functions/api/_middleware';
import type { PagesContext } from '../../functions/api/_shared';
import { onRequestGet as healthGet } from '../../functions/api/health';
import { onRequestGet as openApiGet } from '../../functions/api/openapi.json';
import { onRequestPost as pdfPost } from '../../functions/api/pdf';
import { onRequestPost as popPost } from '../../functions/api/pop';
import { onRequestGet as templatesGet } from '../../functions/api/templates';
import { onRequestPost as validatePost } from '../../functions/api/validate';
import { popToMarkdown } from '../utils/markdown';

function makeContext(url: string, init?: RequestInit): PagesContext {
  return {
    request: new Request(url, init),
    next: async () => new Response('ok', { status: 200 }),
  };
}

describe('Cloudflare Pages Functions API', () => {
  it('handles OPTIONS preflight CORS cleanly', async () => {
    const res = await middleware(
      makeContext('https://genpop.local/api/pop', { method: 'OPTIONS' })
    );
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('returns service metadata on GET /api/health', async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.schema).toBe('genpop.document.v1');
  });

  it('lists templates and fetches a specific template on GET /api/templates', async () => {
    const listRes = await templatesGet(makeContext('https://genpop.local/api/templates'));
    expect(listRes.status).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.templates).toHaveLength(4);

    const oneRes = await templatesGet(
      makeContext('https://genpop.local/api/templates?id=ti-infra')
    );
    expect(oneRes.status).toBe(200);
    const oneBody = await oneRes.json();
    expect(oneBody.envelope.schema).toBe('genpop.document.v1');
    expect(oneBody.envelope.document.code).toBe('POP-TI-001');

    const missingRes = await templatesGet(
      makeContext('https://genpop.local/api/templates?id=nao-existe')
    );
    expect(missingRes.status).toBe(404);

    const manualListRes = await templatesGet(
      makeContext('https://genpop.local/api/templates?type=manual')
    );
    expect(manualListRes.status).toBe(200);
    const manualListBody = await manualListRes.json();
    expect(manualListBody.templates).toHaveLength(3);
    expect(manualListBody.templates[0].documentType).toBe('manual');

    const allListRes = await templatesGet(
      makeContext('https://genpop.local/api/templates?type=all')
    );
    expect(allListRes.status).toBe(200);
    const allListBody = await allListRes.json();
    expect(allListBody.templates).toHaveLength(7);

    const manualOneRes = await templatesGet(
      makeContext('https://genpop.local/api/templates?id=manual-sistema')
    );
    expect(manualOneRes.status).toBe(200);
    const manualOneBody = await manualOneRes.json();
    expect(manualOneBody.envelope.document.documentType).toBe('manual');

    const badTypeRes = await templatesGet(
      makeContext('https://genpop.local/api/templates?type=desconhecido')
    );
    expect(badTypeRes.status).toBe(400);
  });

  it('creates a normalized genpop.document.v1 POP and Markdown on POST /api/pop', async () => {
    const payload = {
      code: 'POP-SEC-09',
      title: 'Rotação de Chaves de API',
      department: 'Segurança',
      steps: [
        {
          title: 'Gerar nova chave',
          action: 'Emitir chave temporária no cofre.',
          substeps: ['Registrar protocolo'],
          callouts: [{ type: 'warning', content: 'Nunca versionar no Git.' }],
        },
      ],
    };

    const res = await popPost(
      makeContext('https://genpop.local/api/pop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.filename).toBe('POP-SEC-09_v1.0.json');
    expect(body.openUrl).toContain('https://pop.eipiai.uk/#doc=');
    expect(body.pdfUrl).toContain('&export=pdf');
    expect(body.envelope.schema).toBe('genpop.document.v1');
    expect(body.envelope.document.steps[0].id).toMatch(/^step-/);
    expect(body.markdown).toContain('# POP-SEC-09 — Rotação de Chaves de API');

    const pdfRes = await pdfPost(
      makeContext('https://genpop.local/api/pdf?download=true', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: 'manual',
          layoutId: 'manual-editorial',
          primaryColor: '#3E2723',
          title: 'Manual de Café',
          steps: [{ title: 'Aquecer água', action: 'Ferva sem exageros.' }],
        }),
      })
    );
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers.get('Content-Type')).toBe('application/pdf');
    expect(pdfRes.headers.get('Content-Disposition')).toContain('MANUAL-DE-CAFE_v1.0.pdf');
    const pdfBuf = new Uint8Array(await pdfRes.arrayBuffer());
    const pdfSig = String.fromCharCode(...pdfBuf.slice(0, 8));
    expect(pdfSig).toBe('%PDF-1.4');

    const popPdfRes = await popPost(
      makeContext('https://genpop.local/api/pop?format=pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
    expect(popPdfRes.status).toBe(200);
    expect(popPdfRes.headers.get('Content-Type')).toBe('application/pdf');

    const dlRes = await popPost(
      makeContext('https://genpop.local/api/pop?download=true', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
    expect(dlRes.headers.get('Content-Disposition')).toContain('POP-SEC-09_v1.0.json');
  });

  it('validates payloads and reports errors/warnings on POST /api/validate', async () => {
    const badRes = await validatePost(
      makeContext('https://genpop.local/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foo: 'bar' }),
      })
    );
    expect(badRes.status).toBe(400);

    const warnRes = await validatePost(
      makeContext('https://genpop.local/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: 'POP-X',
          title: 'Teste',
          primaryColor: 'azul',
          steps: [],
        }),
      })
    );
    expect(warnRes.status).toBe(200);
    const warnBody = await warnRes.json();
    expect(warnBody.valid).toBe(true);
    expect(warnBody.warnings.length).toBeGreaterThanOrEqual(2);
    expect(popToMarkdown(warnBody.envelope.document)).toContain('# POP-X — Teste');
  });

  it('serves OpenAPI 3.1 spec, .well-known/mcp.json, and Accept: text/markdown negotiation', async () => {
    const oaRes = await openApiGet();
    expect(oaRes.status).toBe(200);
    const oaBody = await oaRes.json();
    expect(oaBody.openapi).toBe('3.1.0');
    expect(oaBody.servers[0].url).toBe('https://pop.eipiai.uk/api');
    expect(oaBody.components.schemas.POPDocument).toBeDefined();
    expect(oaBody.components.schemas.ErrorResponse).toBeDefined();
    expect(oaBody.components.schemas.ValidateResponse).toBeDefined();
    expect(oaBody.components.schemas.TemplatesListResponse).toBeDefined();
    expect(oaBody.components.schemas.HealthResponse).toBeDefined();
    expect(oaBody.paths['/pop'].post.requestBody.content['application/json'].examples.manualExemplo).toBeDefined();

    const mcpRes = await mcpDiscoveryGet();
    expect(mcpRes.status).toBe(200);
    const mcpBody = await mcpRes.json();
    expect(mcpBody.name).toBe('genpop-mcp');
    expect(mcpBody.tools).toHaveLength(5);

    const mdRes = await docsMiddleware({
      request: new Request('https://docs.pop.eipiai.uk/', {
        headers: { Accept: 'text/markdown' },
      }),
      next: async () => new Response('<html></html>', { status: 200 }),
      env: {
        ASSETS: {
          fetch: async () =>
            new Response('# GenPoP — Documentação Completa', { status: 200 }),
        },
      },
    });
    expect(mdRes.status).toBe(200);
    expect(mdRes.headers.get('Content-Type')).toContain('text/markdown');
    expect(mdRes.headers.get('Vary')).toBe('Accept');
    expect(await mdRes.text()).toContain('# GenPoP');

    const htmlRes = await docsMiddleware({
      request: new Request('https://docs.pop.eipiai.uk/', {
        headers: { Accept: 'text/html' },
      }),
      next: async () =>
        new Response('<html><body>ok</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        }),
      env: {},
    });
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get('Link')).toContain('/openapi.json');
    expect(htmlRes.headers.get('Link')).toContain('/llms.txt');
    expect(htmlRes.headers.get('X-API-Base')).toBe('https://pop.eipiai.uk/api');

    const rootHtmlRes = await rootMiddleware({
      request: new Request('https://pop.eipiai.uk/', {
        headers: { Accept: 'text/html' },
      }),
      next: async () =>
        new Response('<html><body>ok</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        }),
      env: {},
    });
    expect(rootHtmlRes.status).toBe(200);
    expect(rootHtmlRes.headers.get('X-Docs-URL')).toBe('https://docs.pop.eipiai.uk');
    expect(rootHtmlRes.headers.get('X-OpenAPI-Spec')).toBe(
      'https://pop.eipiai.uk/api/openapi.json'
    );
  });
});
