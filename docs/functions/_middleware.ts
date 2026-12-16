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
    url.pathname === '/.well-known/mcp.json'
  ) {
    const headers = new Headers(response.headers);
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Vary', 'Accept');
    if (url.pathname.endsWith('.txt')) {
      headers.set('Content-Type', 'text/markdown; charset=utf-8');
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
