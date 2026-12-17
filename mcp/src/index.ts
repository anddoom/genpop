import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { MANUAL_TEMPLATES, POP_TEMPLATES } from '../../src/data/templates.ts';
import type { POPDocument } from '../../src/types/pop.ts';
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
  title: z.string().optional(),
  role: z.string().optional(),
  action: z.string().optional(),
  content: z.string().optional(),
  description: z.string().optional(),
  body: z.string().optional(),
  substeps: z.array(z.string()).optional(),
  items: z.array(z.string()).optional(),
  callouts: z.array(calloutSchema).optional(),
});

const exceptionSchema = z.object({
  id: z.string().optional(),
  scenario: z.string().optional(),
  question: z.string().optional(),
  problem: z.string().optional(),
  q: z.string().optional(),
  action: z.string().optional(),
  answer: z.string().optional(),
  solution: z.string().optional(),
  a: z.string().optional(),
  escalation: z.string().optional(),
  contact: z.string().optional(),
  support: z.string().optional(),
});

const ALL_TEMPLATE_IDS = [
  'blank',
  'ti-infra',
  'admin-rh',
  'operacoes-atendimento',
  'manual-blank',
  'manual-sistema',
  'manual-onboarding',
] as const;

const createPopArgsSchema = z.object({
  templateId: z.enum(ALL_TEMPLATE_IDS).optional(),
  documentType: z.enum(['pop', 'manual']).optional(),
  layoutId: z
    .enum(['classic-institutional', 'modern-cards', 'manual-editorial', 'manual-modern'])
    .optional(),
  primaryColor: z.string().optional(),
  logoBase64: z.string().nullable().optional(),
  organizationName: z.string().optional(),
  code: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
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
  // Aliases aceitos no modo Manual
  intro: z.string().optional(),
  introduction: z.string().optional(),
  audience: z.string().optional(),
  targetAudience: z.string().optional(),
  requirements: z.array(z.string()).optional(),
  chapters: z.array(stepSchema).optional(),
  sections: z.array(stepSchema).optional(),
  faq: z.array(exceptionSchema).optional(),
  troubleshooting: z.array(exceptionSchema).optional(),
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
  version: '1.2.0',
});

server.registerTool(
  'genpop_list_templates',
  {
    description:
      'Lista os modelos de POP (4) e Manual (3) do GenPoP ou retorna o documento completo de um modelo específico (templateId).',
    inputSchema: {
      type: z
        .enum(['pop', 'manual', 'all'])
        .optional()
        .describe('Filtra a listagem por tipo quando templateId não é informado (padrão: all).'),
      templateId: z
        .enum(ALL_TEMPLATE_IDS)
        .optional()
        .describe('ID opcional do modelo para retornar o JSON completo.'),
    },
  },
  async ({ type, templateId }) => {
    const allTemplates = [
      ...POP_TEMPLATES.map((t) => ({ ...t, documentType: 'pop' as const })),
      ...MANUAL_TEMPLATES.map((t) => ({ ...t, documentType: 'manual' as const })),
    ];

    if (templateId) {
      const match = allTemplates.find((t) => t.id === templateId);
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
          documentType: match.documentType,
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

    const filtered =
      type === 'pop'
        ? allTemplates.filter((t) => t.documentType === 'pop')
        : type === 'manual'
          ? allTemplates.filter((t) => t.documentType === 'manual')
          : allTemplates;

    const list = filtered.map((t) => ({
      id: t.id,
      documentType: t.documentType,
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
      'Cria um POP ou Manual estruturado no formato oficial genpop.document.v1 (compatível com "Abrir Arquivo" no GenPoP Web) e opcionalmente grava o .json no disco.',
    inputSchema: createPopArgsSchema.shape,
  },
  async (args) => {
    const { outputJsonPath, ...popFields } = args;
    const { envelope, filename, warnings } = createPOPFromInput(
      popFields as CreatePOPInput
    );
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
              warnings,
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
      'Valida e normaliza um JSON de POP ou Manual (arquivo em disco, texto JSON ou objeto), retornando erros, warnings e o envelope genpop.document.v1.',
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
      'Converte um POP ou Manual do GenPoP (via arquivo .json, texto JSON ou objeto) para Markdown estruturado e auditável.',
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
      'Gera um arquivo PDF A4 vetorial real de POP ou Manual (suporta Classic, Modern Cards, Manual Editorial e Manual Moderno, incluindo logoBase64) e salva em disco.',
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
