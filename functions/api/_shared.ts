export interface PagesContext {
  request: Request;
  next: () => Promise<Response>;
  env?: {
    ASSETS?: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
    };
  };
}

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Access-Control-Expose-Headers': 'Content-Disposition, X-GenPoP-Warnings',
};

export function encodeAsciiHeaderJson(value: unknown): string {
  const json = JSON.stringify(value);
  return json.replace(/[\u007f-\uffff]/g, (ch) => {
    const code = ch.charCodeAt(0);
    return `\\u${code.toString(16).padStart(4, '0')}`;
  });
}

export function buildWarningsHeader(warnings: string[]): Record<string, string> {
  if (warnings.length === 0) return {};
  const encoded = encodeAsciiHeaderJson(warnings);
  if (encoded.length <= 2000) {
    return { 'X-GenPoP-Warnings': encoded };
  }
  return {
    'X-GenPoP-Warnings': encodeAsciiHeaderJson([
      ...warnings.slice(0, 5),
      `... (${warnings.length - 5} avisos adicionais omitidos do header)`,
    ]),
  };
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

export function jsonHeadResponse(
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(null, {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

export function errorResponse(message: string, status = 400, details?: string[]): Response {
  return jsonResponse(
    {
      ok: false,
      error: message,
      ...(details && details.length > 0 ? { details } : {}),
    },
    status
  );
}

export async function readJsonBody(request: Request): Promise<
  | { ok: true; data: unknown }
  | { ok: false; response: Response }
> {
  try {
    const text = await request.text();
    if (!text.trim()) {
      return {
        ok: false,
        response: errorResponse('Corpo da requisição vazio. Envie um JSON válido.', 400),
      };
    }
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return {
      ok: false,
      response: errorResponse('JSON malformado no corpo da requisição.', 400),
    };
  }
}
