import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { POP_TEMPLATES } from '../../src/data/templates.ts';
import type { POPDocument, TemplateId } from '../../src/types/pop.ts';
import { buildSafeFilename } from '../../src/utils/jsonFile.ts';
import { popToMarkdown } from '../../src/utils/markdown.ts';
import {
  createPOPFromInput,
  validatePOPPayload,
  type CreatePOPInput,
} from '../../src/utils/popBuilder.ts';
import { renderPOPToPdfBuffer } from './pdfNode.ts';

const calloutSchema = z.object({
  id: z.string().optional(),
  type: z.enum(['warning', 'example', 'tip']),
  content: z.string(),
});

const stepSchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  role: z.string().optional(),
  action: z.string(),
  substeps: z.array(z.string()).optional(),
  callouts: z.array(calloutSchema).optional(),
});

const exceptionSchema = z.object({
  id: z.string().optional(),
  scenario: z.string(),
  action: z.string(),
  escalation: z.string(),
});

const createPopArgsSchema = z.object({
  templateId: z
    .enum(['blank', 'ti-infra', 'admin-rh', 'operacoes-atendimento'])
    .optional(),
  layoutId: z.enum(['classic-institutional', 'modern-cards']).optional(),
  primaryColor: z.string().optional(),
  logoBase64: z.string().nullable().optional(),
  organizationName: z.string().optional(),
  code: z.string().optional(),
  title: z.string().optional(),
  version: z.string().optional(),
  status: z.enum(['Rascunho', 'Em Revisão', 'Vigente', 'Obsoleto']).optional(),
  effectiveDate: z.string().optional(),
  reviewDate: z.string().optional(),
  department: z.string().optional(),
  author: z.string().optional(),
  approver: z.string().optional(),
  classification: z.string().optional(),
  objective: z.string().optional(),
  applicability: z.string().optional(),
  prerequisites: z.array(z.string()).optional(),
  steps: z.array(stepSchema).optional(),
  exceptions: z.array(exceptionSchema).optional(),
  completionCriteria: z.string().optional(),
  outputJsonPath: z
    .string()
    .optional()
    .describe('Caminho opcional para salvar o arquivo .json gerado no disco.'),
});

async function resolvePOPDocument(args: {
  inputJsonPath?: string;
  jsonText?: string;
  document?: Record<string, unknown>;
}): Promise<
  | { ok: true; document: POPDocument; warnings: string[] }
  | { ok: false; error: string }
> {
  let raw: unknown;

  if (args.inputJsonPath) {
    try {
      const content = await readFile(resolve(args.inputJsonPath), 'utf-8');
      raw = JSON.parse(content);
    } catch (err) {
      return {
        ok: false,
        error: `Não foi possível ler o JSON em "${args.inputJsonPath}": ${
          err instanceof Error ? err.message : String(err)
        }`,
      };
    }
  } else if (args.jsonText) {
    try {
      raw = JSON.parse(args.jsonText);
    } catch {
      return { ok: false, error: 'jsonText não contém um JSON válido.' };
    }
  } else if (args.document) {
    raw = args.document;
  } else {
    return {
      ok: false,
      error: 'Informe "inputJsonPath", "jsonText" ou "document".',
    };
  }

  const validation = validatePOPPayload(raw);
  if (!validation.valid) {
    return { ok: false, error: validation.errors.join(' ') };
  }
  return {
    ok: true,
    document: validation.document,
    warnings: validation.warnings,
  };
}

const server = new McpServer({
  name: 'genpop-mcp',
  version: '1.0.0',
});

server.registerTool(
  'genpop_list_templates',
  {
    description:
      'Lista os modelos padrão do GenPoP ou retorna o documento completo de um modelo específico (blank, ti-infra, admin-rh, operacoes-atendimento).',
    inputSchema: {
      templateId: z
        .enum(['blank', 'ti-infra', 'admin-rh', 'operacoes-atendimento'])
        .optional()
        .describe('ID opcional do modelo para retornar o JSON completo.'),
    },
  },
  async ({ templateId }) => {
    if (templateId) {
      const match = POP_TEMPLATES.find((t) => t.id === (templateId as TemplateId));
      if (!match) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Modelo "${templateId}" não encontrado.` }],
        };
      }
      const doc = match.create();
      const payload = {
        template: {
          id: match.id,
          name: match.name,
          subtitle: match.subtitle,
          badge: match.badge,
        },
        envelope: {
          schema: 'genpop.document.v1',
          exportedAt: new Date().toISOString(),
          document: doc,
        },
      };
      return {
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      };
    }

    const list = POP_TEMPLATES.map((t) => ({
      id: t.id,
      name: t.name,
      subtitle: t.subtitle,
      badge: t.badge,
    }));
    return {
      content: [{ type: 'text', text: JSON.stringify({ templates: list }, null, 2) }],
    };
  }
);

server.registerTool(
  'genpop_create_pop',
  {
    description:
      'Cria um POP estruturado no formato oficial genpop.document.v1 (compatível com "Abrir Arquivo" no GenPoP Web) e opcionalmente grava o arquivo .json no disco.',
    inputSchema: createPopArgsSchema.shape,
  },
  async (args) => {
    const { outputJsonPath, ...popFields } = args;
    const { envelope, filename } = createPOPFromInput(popFields as CreatePOPInput);
    const jsonString = JSON.stringify(envelope, null, 2);

    let savedPath: string | null = null;
    if (outputJsonPath) {
      const target = resolve(outputJsonPath);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, jsonString, 'utf-8');
      savedPath = target;
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              ok: true,
              filename,
              ...(savedPath ? { savedPath } : {}),
              envelope,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.registerTool(
  'genpop_validate_pop',
  {
    description:
      'Valida e normaliza um JSON de POP (arquivo em disco, texto JSON ou objeto), retornando erros ou o envelope genpop.document.v1 normalizado.',
    inputSchema: {
      inputJsonPath: z.string().optional(),
      jsonText: z.string().optional(),
      document: z.record(z.string(), z.unknown()).optional(),
    },
  },
  async (args) => {
    const resolved = await resolvePOPDocument(args);
    if (!resolved.ok) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: JSON.stringify({ valid: false, error: resolved.error }, null, 2),
          },
        ],
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              valid: true,
              warnings: resolved.warnings,
              envelope: {
                schema: 'genpop.document.v1',
                exportedAt: new Date().toISOString(),
                document: resolved.document,
              },
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.registerTool(
  'genpop_render_markdown',
  {
    description:
      'Converte um POP do GenPoP (via arquivo .json, texto JSON ou objeto) para Markdown estruturado e auditável.',
    inputSchema: {
      inputJsonPath: z.string().optional(),
      jsonText: z.string().optional(),
      document: z.record(z.string(), z.unknown()).optional(),
    },
  },
  async (args) => {
    const resolved = await resolvePOPDocument(args);
    if (!resolved.ok) {
      return {
        isError: true,
        content: [{ type: 'text', text: resolved.error }],
      };
    }

    return {
      content: [{ type: 'text', text: popToMarkdown(resolved.document) }],
    };
  }
);

server.registerTool(
  'genpop_export_pdf',
  {
    description:
      'Gera um arquivo PDF A4 vetorial real do POP (mesmo layout Classic ou Modern Cards do GenPoP Web, com cabeçalho repetido e Página X de Y) e salva em disco.',
    inputSchema: {
      inputJsonPath: z.string().optional(),
      jsonText: z.string().optional(),
      document: z.record(z.string(), z.unknown()).optional(),
      outputPdfPath: z
        .string()
        .optional()
        .describe('Caminho de destino para o arquivo .pdf (padrão: diretório atual + código_versão.pdf).'),
    },
  },
  async (args) => {
    const resolved = await resolvePOPDocument(args);
    if (!resolved.ok) {
      return {
        isError: true,
        content: [{ type: 'text', text: resolved.error }],
      };
    }

    const pdfBuffer = await renderPOPToPdfBuffer(resolved.document);
    const defaultName = buildSafeFilename(resolved.document, 'pdf');
    const targetPath = resolve(args.outputPdfPath || defaultName);

    await mkdir(dirname(targetPath), { recursive: true });
    await writeFile(targetPath, pdfBuffer);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              ok: true,
              outputPdfPath: targetPath,
              bytes: pdfBuffer.byteLength,
              layoutId: resolved.document.layoutId,
              code: resolved.document.code,
              version: resolved.document.version,
              warnings: resolved.warnings,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('Erro ao iniciar genpop-mcp:', err);
  process.exit(1);
});
