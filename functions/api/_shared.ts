export interface PagesContext {
  request: Request;
  next: () => Promise<Response>;
}

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};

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
