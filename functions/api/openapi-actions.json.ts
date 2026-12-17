import openApiSpec from '../../public/openapi.json';
import { jsonHeadResponse, jsonResponse } from './_shared';

function stripStrict31Constructs(node: unknown): unknown {
  if (Array.isArray(node)) {
    return node.map(stripStrict31Constructs);
  }
  if (!node || typeof node !== 'object') {
    return node;
  }

  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (key === 'const') {
      out.enum = [value];
      continue;
    }
    if (key === 'type' && Array.isArray(value)) {
      const nonNull = value.find((t) => t !== 'null');
      out.type = typeof nonNull === 'string' ? nonNull : 'string';
      continue;
    }
    if (key === 'examples') {
      continue;
    }
    out[key] = stripStrict31Constructs(value);
  }
  return out;
}

export function buildActionsOpenApiSpec() {
  const sanitizedSchemas = stripStrict31Constructs(openApiSpec.components.schemas) as Record<
    string,
    unknown
  >;

  return {
    openapi: '3.1.0',
    info: {
      title: 'GenPoP API (Custom GPT Actions)',
      version: openApiSpec.info.version,
      description:
        'Perfil enxuto do OpenAPI do GenPoP otimizado para ChatGPT Custom GPT Actions: retorna JSON (genpop.document.v1), Markdown e links pdfUrl/openUrl via POST /api/pop sem respostas binárias. Aceita campos de POP e aliases de Manual (intro, audience, requirements, chapters, faq).',
    },
    servers: openApiSpec.servers,
    paths: {
      '/health': {
        get: {
          operationId: 'getHealth',
          summary: 'Status da API e versão ativa',
          responses: {
            '200': {
              description: 'Serviço operacional',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/HealthResponse' },
                },
              },
            },
          },
        },
      },
      '/templates': {
        get: {
          operationId: 'listTemplates',
          summary: 'Listar modelos POP/Manual ou buscar modelo por ?id=',
          parameters: openApiSpec.paths['/templates'].get.parameters,
          responses: {
            '200': {
              description: 'Lista de modelos ou modelo completo com ?id=',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/TemplatesListResponse' },
                },
              },
            },
            '400': {
              description: 'Parâmetro inválido',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                },
              },
            },
            '404': {
              description: 'Modelo não encontrado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                },
              },
            },
          },
        },
      },
      '/pop': {
        post: {
          operationId: 'createPopOrManual',
          summary: 'Criar POP ou Manual e obter pdfUrl, openUrl, JSON e Markdown',
          description:
            'Cria e normaliza POP ou Manual no schema genpop.document.v1. Para ChatGPT Actions, chame sem format=pdf e apresente pdfUrl (abre e exporta PDF A4 no navegador) e openUrl ao usuário. Informe ao menos um de: templateId, title, code, steps ou chapters.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreatePOPInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Documento normalizado com links pdfUrl/openUrl, warnings e Markdown',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/CreatePOPResponse' },
                },
              },
            },
            '400': {
              description: 'JSON inválido ou campos estruturais ausentes',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                },
              },
            },
          },
        },
      },
      '/validate': {
        post: {
          operationId: 'validatePopOrManual',
          summary: 'Validar e normalizar payload de POP ou Manual',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreatePOPInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Documento válido',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ValidateResponse' },
                },
              },
            },
            '400': {
              description: 'Erros estruturais no payload',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ValidateErrorResponse' },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: sanitizedSchemas,
    },
  };
}

export async function onRequestGet(): Promise<Response> {
  return jsonResponse(buildActionsOpenApiSpec());
}

export async function onRequestHead(): Promise<Response> {
  return jsonHeadResponse();
}
