import { describe, expect, it } from 'vitest';
import { onRequest as docsMiddleware } from '../../docs/functions/_middleware';
import { onRequest as rootMiddleware } from '../../functions/_middleware';
import { onRequestGet as llmsWellKnownGet, onRequestHead as llmsWellKnownHead } from '../../functions/.well-known/llms.txt';
import { onRequestGet as mcpDiscoveryGet, onRequestHead as mcpDiscoveryHead } from '../../functions/.well-known/mcp.json';
import { onRequest as middleware } from '../../functions/api/_middleware';
import type { PagesContext } from '../../functions/api/_shared';
import { onRequestGet as healthGet, onRequestHead as healthHead } from '../../functions/api/health';
import { onRequestGet as apiIndexGet, onRequestHead as apiIndexHead } from '../../functions/api/index';
import { onRequestGet as openApiActionsGet, onRequestHead as openApiActionsHead } from '../../functions/api/openapi-actions.json';
import { onRequestGet as openApiGet, onRequestHead as openApiHead } from '../../functions/api/openapi.json';
import { onRequestPost as pdfPost } from '../../functions/api/pdf';
import { onRequestPost as popPost } from '../../functions/api/pop';
import { onRequestGet as templatesGet, onRequestHead as templatesHead } from '../../functions/api/templates';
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

  it('returns service metadata on GET/HEAD /api and /api/health', async () => {
    const idxRes = await apiIndexGet();
    expect(idxRes.status).toBe(200);
    const idxBody = await idxRes.json();
    expect(idxBody.ok).toBe(true);
    expect(idxBody.apiVersion).toBe('1.2.0');

    const idxHead = await apiIndexHead();
    expect(idxHead.status).toBe(200);
    expect(idxHead.headers.get('Content-Type')).toContain('application/json');

    const res = await healthGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.apiVersion).toBe('1.2.0');
    expect(body.schema).toBe('genpop.document.v1');

    const headRes = await healthHead();
    expect(headRes.status).toBe(200);
    expect(headRes.headers.get('Content-Type')).toContain('application/json');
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

    const headTplRes = await templatesHead();
    expect(headTplRes.status).toBe(200);
    expect(headTplRes.headers.get('Content-Type')).toContain('application/json');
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

  it('converts Manual aliases and surfaces warnings on /pop, /pdf and /validate', async () => {
    const manualAliasPayload = {
      documentType: 'manual',
      layoutId: 'manual-editorial',
      primaryColor: '#3E2723',
      title: 'Manual de Café Passado',
      intro: 'Guia rápido de preparo diário.',
      audience: 'Equipe do escritório.',
      requirements: ['Água filtrada', 'Filtro de papel'],
      chapters: [
        {
          title: 'Aquecer a água',
          content: 'Ferva a água e aguarde 30s.',
          items: ['Escaldar o filtro'],
        },
      ],
      faq: [
        {
          question: 'Ficou fraco',
          answer: 'Use proporção 1:10.',
          contact: 'Copa',
        },
      ],
      campoInválido: 'teste',
    };

    const popRes = await popPost(
      makeContext('https://genpop.local/api/pop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manualAliasPayload),
      })
    );
    expect(popRes.status).toBe(200);
    const popBody = await popRes.json();
    expect(popBody.envelope.document.objective).toBe('Guia rápido de preparo diário.');
    expect(popBody.envelope.document.applicability).toBe('Equipe do escritório.');
    expect(popBody.envelope.document.prerequisites).toEqual(['Água filtrada', 'Filtro de papel']);
    expect(popBody.envelope.document.steps[0].action).toBe('Ferva a água e aguarde 30s.');
    expect(popBody.envelope.document.steps[0].substeps).toEqual(['Escaldar o filtro']);
    expect(popBody.envelope.document.exceptions[0].scenario).toBe('Ficou fraco');
    expect(popBody.markdown).toContain('## 4. Conteúdo do Manual');
    expect(popBody.markdown).toContain('Aquecer a água');
    expect(popBody.warnings).toContain('Campo desconhecido "campoInválido" ignorado na normalização.');

    const pdfRes = await pdfPost(
      makeContext('https://genpop.local/api/pdf?download=true', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manualAliasPayload),
      })
    );
    expect(pdfRes.status).toBe(200);
    const rawWarnHeader = pdfRes.headers.get('X-GenPoP-Warnings');
    expect(rawWarnHeader).toBeTruthy();
    const decodedWarnings = JSON.parse(rawWarnHeader!);
    expect(decodedWarnings).toContain(
      'Campo desconhecido "campoInválido" ignorado na normalização.'
    );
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
    expect(oaBody.info.version).toBe('1.2.0');
    expect(oaBody.servers[0].url).toBe('https://pop.eipiai.uk/api');
    expect(oaBody.components.schemas.POPDocument).toBeDefined();
    expect(oaBody.components.schemas.HealthResponse.properties.apiVersion).toBeDefined();
    expect(oaBody.components.schemas.CreatePOPResponse.properties.warnings).toBeDefined();
    expect(oaBody.components.schemas.CreatePOPInput.properties.chapters).toBeDefined();

    const oaHeadRes = await openApiHead();
    expect(oaHeadRes.status).toBe(200);
    expect(oaHeadRes.headers.get('Content-Type')).toContain('application/json');

    const actionsRes = await openApiActionsGet();
    expect(actionsRes.status).toBe(200);
    const actionsBody = await actionsRes.json();
    expect(actionsBody.openapi).toBe('3.1.0');
    expect(actionsBody.paths['/pdf']).toBeUndefined();
    expect(actionsBody.paths['/pop'].post.responses['200'].content['application/pdf']).toBeUndefined();
    const actionsJsonText = JSON.stringify(actionsBody);
    expect(actionsJsonText).not.toContain('"oneOf"');
    expect(actionsJsonText).not.toContain('"const"');
    expect(actionsJsonText).not.toContain('["string","null"]');

    const actionsHeadRes = await openApiActionsHead();
    expect(actionsHeadRes.status).toBe(200);

    const mcpRes = await mcpDiscoveryGet();
    expect(mcpRes.status).toBe(200);
    const mcpBody = await mcpRes.json();
    expect(mcpBody.name).toBe('genpop-mcp');
    expect(mcpBody.tools).toHaveLength(5);

    const mcpHeadRes = await mcpDiscoveryHead();
    expect(mcpHeadRes.status).toBe(200);

    const llmsWkRes = await llmsWellKnownGet(
      makeContext('https://pop.eipiai.uk/.well-known/llms.txt')
    );
    expect(llmsWkRes.status).toBe(200);
    expect(llmsWkRes.headers.get('Content-Type')).toContain('text/markdown');
    expect(await llmsWkRes.text()).toContain('POST /api/pdf');

    const llmsWkHeadRes = await llmsWellKnownHead();
    expect(llmsWkHeadRes.status).toBe(200);

    const docsLlmsWkRes = await docsMiddleware({
      request: new Request('https://docs.pop.eipiai.uk/.well-known/llms.txt'),
      next: async () => new Response('<html></html>', { status: 200 }),
      env: {
        ASSETS: {
          fetch: async () => new Response('# GenPoP\n\nPOST /api/pdf', { status: 200 }),
        },
      },
    });
    expect(docsLlmsWkRes.status).toBe(200);
    expect(docsLlmsWkRes.headers.get('Content-Type')).toContain('text/markdown');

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
