interface RootPagesContext {
  request: Request;
  next: () => Promise<Response>;
  env: {
    ASSETS?: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
    };
  };
}

export async function onRequest(context: RootPagesContext): Promise<Response> {
  const url = new URL(context.request.url);

  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/.well-known/')
  ) {
    return context.next();
  }

  const accept = context.request.headers.get('accept') ?? '';
  const wantsMarkdown =
    url.searchParams.get('format') === 'md' ||
    accept.includes('text/markdown');

  const isHtmlRoute =
    url.pathname === '/' ||
    url.pathname === '/index.html';

  if (wantsMarkdown && isHtmlRoute && context.env.ASSETS) {
    const mdUrl = new URL('/llms-full.txt', url.origin);
    const mdResponse = await context.env.ASSETS.fetch(mdUrl);
    if (mdResponse.ok) {
      return new Response(mdResponse.body, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept',
          'Access-Control-Allow-Origin': '*',
          'X-GenPoP-Markdown': 'llms-full.txt',
        },
      });
    }
  }

  const response = await context.next();
  if (
    url.pathname === '/llms.txt' ||
    url.pathname === '/llms-full.txt' ||
    url.pathname === '/openapi.json' ||
    url.pathname === '/robots.txt' ||
    url.pathname === '/sitemap.xml'
  ) {
    const headers = new Headers(response.headers);
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Vary', 'Accept');
    if (url.pathname === '/robots.txt') {
      headers.set('Content-Type', 'text/plain; charset=utf-8');
    } else if (url.pathname === '/sitemap.xml') {
      headers.set('Content-Type', 'application/xml; charset=utf-8');
    } else if (url.pathname.endsWith('.txt')) {
      headers.set('Content-Type', 'text/markdown; charset=utf-8');
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  if (isHtmlRoute) {
    const headers = new Headers(response.headers);
    headers.append(
      'Link',
      '</api/openapi.json>; rel="describedby"; type="application/openapi+json"'
    );
    headers.append(
      'Link',
      '</llms.txt>; rel="alternate"; type="text/markdown"'
    );
    headers.append(
      'Link',
      '<https://docs.pop.eipiai.uk/>; rel="documentation"'
    );
    headers.set('X-Docs-URL', 'https://docs.pop.eipiai.uk');
    headers.set('X-API-Base', 'https://pop.eipiai.uk/api');
    headers.set('X-OpenAPI-Spec', 'https://pop.eipiai.uk/api/openapi.json');
    headers.set('X-LLMs-Txt', 'https://pop.eipiai.uk/llms.txt');
    headers.set('X-MCP-Manifest', 'https://pop.eipiai.uk/.well-known/mcp.json');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
