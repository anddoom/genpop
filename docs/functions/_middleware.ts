interface DocsPagesContext {
  request: Request;
  next: () => Promise<Response>;
  env: {
    ASSETS?: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
    };
  };
}

export async function onRequest(context: DocsPagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const accept = context.request.headers.get('accept') ?? '';
  const wantsMarkdown =
    url.searchParams.get('format') === 'md' ||
    accept.includes('text/markdown');

  const isHtmlRoute =
    url.pathname === '/' ||
    url.pathname === '/index.html' ||
    (!url.pathname.includes('.') && !url.pathname.startsWith('/assets/'));

  if (url.pathname === '/.well-known/llms.txt' && context.env.ASSETS) {
    const llmsRes = await context.env.ASSETS.fetch(new URL('/llms.txt', url.origin));
    if (llmsRes.ok) {
      const headers = {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Vary': 'Accept',
        'Access-Control-Allow-Origin': '*',
      };
      return new Response(context.request.method === 'HEAD' ? null : llmsRes.body, {
        status: 200,
        headers,
      });
    }
  }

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
    url.pathname === '/.well-known/mcp.json' ||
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
      '</openapi.json>; rel="describedby"; type="application/openapi+json"'
    );
    headers.append(
      'Link',
      '</llms.txt>; rel="alternate"; type="text/markdown"'
    );
    headers.append(
      'Link',
      '</llms-full.txt>; rel="alternate"; type="text/markdown"'
    );
    headers.set('X-API-Base', 'https://pop.eipiai.uk/api');
    headers.set('X-OpenAPI-Spec', 'https://docs.pop.eipiai.uk/openapi.json');
    headers.set('X-LLMs-Txt', 'https://docs.pop.eipiai.uk/llms.txt');
    headers.set('X-MCP-Manifest', 'https://pop.eipiai.uk/.well-known/mcp.json');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
