import {
  ArrowRight,
  Cpu,
  FileJson,
  FileText,
  Lock,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  DOCS_CANONICAL_URL,
  POP_CREATE_PARAMS,
  SAMPLE_CREATE_BODY,
  WEB_APP_URL,
  type DocPageId,
} from '../data/docsContent';
import { CodeBlock } from './CodeBlock';
import { MethodBadge } from './MethodBadge';
import { ParamTable } from './ParamTable';

interface DocPagesProps {
  pageId: DocPageId;
  baseUrl: string;
  onNavigate: (id: DocPageId) => void;
}

function Callout({
  title,
  children,
  tone = 'info',
}: {
  title: string;
  children: React.ReactNode;
  tone?: 'info' | 'emerald';
}) {
  const cls =
    tone === 'emerald'
      ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-900 dark:text-emerald-200'
      : 'border-sky-500/30 bg-sky-500/5 text-sky-900 dark:text-sky-200';

  return (
    <div className={`rounded-xl border p-4 text-xs leading-relaxed ${cls}`}>
      <p className="font-semibold mb-1">{title}</p>
      <div className="opacity-90 space-y-1">{children}</div>
    </div>
  );
}

export function DocPages({ pageId, baseUrl, onNavigate }: DocPagesProps) {
  switch (pageId) {
    case 'introduction':
      return (
        <div className="space-y-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-600 dark:text-sky-300">
              <Zap className="h-3 w-3" />
              {DOCS_CANONICAL_URL}
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Documentação GenPoP
            </h1>
            <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              <strong>API HTTP stateless sem autenticação:</strong> gera JSON (<code>genpop.document.v1</code>), Markdown e{' '}
              <strong>PDF A4 binário direto via <code>POST /api/pdf</code></strong>, além de links <code>openUrl</code>/<code>pdfUrl</code> para navegador e ChatGPT Actions, e{' '}
              <strong>MCP Server local (<code>stdio</code>)</strong> para POPs e Manuais.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('endpoint-pdf')}
              className="group rounded-xl border border-zinc-200 bg-white p-5 text-left hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-600 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-sky-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-sky-400">
                  <FileJson className="h-4 w-4" />
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                API HTTP (PDF Binário, JSON &amp; Markdown)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Chame <code>POST /api/pdf</code> para baixar o PDF A4 direto ou <code>POST /api/pop</code> para receber{' '}
                <code>genpop.document.v1</code>, Markdown e <code>openUrl</code>/<code>pdfUrl</code>.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('mcp-setup')}
              className="group rounded-xl border border-zinc-200 bg-white p-5 text-left hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-600 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-emerald-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-emerald-400">
                  <Cpu className="h-4 w-4" />
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                MCP Server Local (stdio)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Conecte Antigravity, Claude Desktop ou Cursor para gerar arquivos <code>.json</code> e{' '}
                <strong>PDFs A4 vetoriais reais</strong> direto no disco.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('quickstart')}
              className="group rounded-xl border border-zinc-200 bg-white p-5 text-left hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-600 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-violet-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-violet-400">
                  <Terminal className="h-4 w-4" />
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Início Rápido
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Faça sua primeira chamada em menos de 1 minuto com cURL, Node.js ou Python.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('schema-pop')}
              className="group rounded-xl border border-zinc-200 bg-white p-5 text-left hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-600 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-amber-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-amber-400">
                  <FileText className="h-4 w-4" />
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Schema POPDocument
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Estrutura completa de <code>genpop.document.v1</code>, layouts e blocos de alerta.
              </p>
            </button>
          </div>

          <Callout title="Privacidade & Zero Persistência em Nuvem" tone="emerald">
            <div className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <p>
                A API HTTP é <strong>100% stateless</strong>: processa o payload em memória e devolve JSON, Markdown ou o binário <strong>PDF A4</strong> imediatamente, sem banco de dados, logs de conteúdo ou nuvem. Para renderizar <code>logoBase64</code> em disco local sem rede, utilize o <strong>MCP Server local</strong>.
              </p>
            </div>
          </Callout>

          {/* Tabela comparativa de canais */}
          <section className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Qual canal usar?
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Cliente / Fluxo</th>
                    <th className="py-2 pr-4 font-semibold">Endpoint / Ferramenta</th>
                    <th className="py-2 font-semibold">Comportamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 text-zinc-600 dark:divide-zinc-800/70 dark:text-zinc-400">
                  <tr>
                    <td className="py-2 pr-4 font-medium text-zinc-900 dark:text-zinc-200">
                      cURL, Python, Node, n8n, scripts
                    </td>
                    <td className="py-2 pr-4">
                      <code>POST /api/pdf</code>
                    </td>
                    <td className="py-2">
                      Retorna o binário <code>application/pdf</code> A4 pronto para salvar.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-zinc-900 dark:text-zinc-200">
                      ChatGPT Custom GPT Actions
                    </td>
                    <td className="py-2 pr-4">
                      <code>POST /api/pop</code> (sem <code>format=pdf</code>)
                    </td>
                    <td className="py-2">
                      Actions não lidam bem com resposta binária: importe <code>/api/openapi-actions.json</code> e devolva <code>pdfUrl</code> / <code>openUrl</code> ao usuário.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-zinc-900 dark:text-zinc-200">
                      Antigravity, Claude Desktop, Cursor
                    </td>
                    <td className="py-2 pr-4">
                      MCP Server Local (<code>stdio</code>)
                    </td>
                    <td className="py-2">
                      Grava <code>.json</code> e gera PDF vetorial em disco via <code>@react-pdf/renderer</code> (suporta <code>logoBase64</code>).
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Resumo técnico visível diretamente na página inicial (para humanos e crawlers) */}
          <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Referência Rápida &amp; Especificações Públicas
              </h2>
              <span className="text-[11px] font-mono text-zinc-500">
                Base URL: {baseUrl}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                  Endpoints da API HTTP (Sem Auth • CORS *)
                </p>
                <ul className="space-y-1 text-zinc-600 dark:text-zinc-400">
                  <li>
                    <code>GET /api</code> &amp; <code>GET /api/health</code> — Índice, <code>apiVersion</code> e schema ativo
                  </li>
                  <li>
                    <code>GET /api/templates</code> — Lista 4 POPs + 3 Manuais ou retorna <code>?id=</code>
                  </li>
                  <li>
                    <code>POST /api/pdf</code> — Retorna diretamente o binário <code>application/pdf</code> A4 via HTTP
                  </li>
                  <li>
                    <code>POST /api/pop</code> — Normaliza POP/Manual e gera JSON, <code>warnings</code>, Markdown + <code>openUrl</code> / <code>pdfUrl</code>
                  </li>
                  <li>
                    <code>POST /api/validate</code> — Valida payload (POP ou Manual) e reporta <code>warnings</code> / erros
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                  Especificações &amp; MCP Server Local (5 tools)
                </p>
                <ul className="space-y-1 text-zinc-600 dark:text-zinc-400">
                  <li>
                    Referência Completa:{' '}
                    <a
                      href="#full-reference"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('full-reference');
                      }}
                      className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      Ver tudo em 1 página
                    </a>
                  </li>
                  <li>
                    OpenAPI 3.1:{' '}
                    <a
                      href="/openapi.json"
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      /openapi.json
                    </a>
                  </li>
                  <li>
                    LLMs Index &amp; Full:{' '}
                    <a
                      href="/llms.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      /llms.txt
                    </a>{' '}
                    •{' '}
                    <a
                      href="/llms-full.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      /llms-full.txt
                    </a>
                  </li>
                  <li>
                    MCP Discovery:{' '}
                    <a
                      href={`${WEB_APP_URL}/.well-known/mcp.json`}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      /.well-known/mcp.json
                    </a>
                  </li>
                  <li>
                    Tools: <code>genpop_list_templates</code>, <code>genpop_create_pop</code>,{' '}
                    <code>genpop_validate_pop</code>, <code>genpop_render_markdown</code>,{' '}
                    <code>genpop_export_pdf</code>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <details className="group rounded-xl border border-zinc-200 bg-zinc-50/60 px-4 py-3 text-xs dark:border-zinc-800/80 dark:bg-zinc-900/30">
            <summary className="cursor-pointer select-none font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200">
              Para agentes de IA (Prompt pronto, ChatGPT Actions &amp; Descoberta)
            </summary>
            <div className="mt-4 space-y-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                Para instruções diretas sem HTML, aponte o agente para{' '}
                <a href="/llms-full.txt" target="_blank" rel="noreferrer" className="underline">
                  /llms-full.txt
                </a>{' '}
                ou{' '}
                <a href={`${baseUrl}`} target="_blank" rel="noreferrer" className="underline">
                  {baseUrl}
                </a>
                . Para importar em <strong>ChatGPT Custom GPT Actions</strong> (sem streams binários), use o spec enxuto{' '}
                <a
                  href={`${baseUrl}/openapi-actions.json`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {baseUrl}/openapi-actions.json
                </a>
                .
              </p>
                <CodeBlock
                title="Prompt pronto para colar em agentes (Claude / ChatGPT / CLI)"
                tabs={[
                  {
                    id: 'prompt',
                    label: 'Prompt',
                    code: `Leia a especificação completa do GenPoP em ${DOCS_CANONICAL_URL}/llms-full.txt (ou o índice JSON em ${baseUrl}).
- Se você tiver acesso HTTP de saída (cURL/Python/CLI), gere o PDF A4 direto com POST ${baseUrl}/pdf?download=true.
- Se estiver em ChatGPT Actions, chame POST ${baseUrl}/pop usando ${baseUrl}/openapi-actions.json e me entregue o pdfUrl e openUrl retornados.
- Se estiver preso em sandbox sem POST/rede, monte o JSON CreatePOPInput (POP ou Manual), codifique o UTF-8 em base64url (+→-, /→_, sem =) até 12.000 chars e me entregue https://pop.eipiai.uk/#doc=<BASE64URL>&export=pdf.
- No modo Manual (documentType: "manual"), você pode usar objective/applicability/prerequisites/steps/exceptions ou intro/audience/requirements/chapters/faq.`,
                  },
                ]}
              />
            </div>
          </details>
        </div>
      );

    case 'quickstart':
      return (
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Primeiros Passos
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Início Rápido
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Gere um POP completo em formato <code>genpop.document.v1</code> usando a API HTTP e abra no{' '}
              <a
                href={WEB_APP_URL}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-zinc-400 underline-offset-4 hover:text-zinc-900 dark:hover:text-white"
              >
                GenPoP Web
              </a>{' '}
              pelo botão <strong>Abrir Arquivo</strong>.
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                1. Envie os dados para <code className="text-sky-600 dark:text-sky-400">POST /api/pop</code>
              </h2>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Você pode partir do zero ou informar <code>templateId</code> (ex: <code>ti-infra</code>) e sobrescrever apenas os campos necessários.
              </p>
              <CodeBlock
                title="Criar POP via API"
                tabs={[
                  {
                    id: 'curl',
                    label: 'cURL',
                    code: `curl -X POST "${baseUrl}/pop" \\
  -H "Content-Type: application/json" \\
  -d '{
    "templateId": "ti-infra",
    "code": "POP-TI-099",
    "title": "Backup e Restauração de Banco de Dados"
  }'`,
                  },
                  {
                    id: 'js',
                    label: 'JavaScript',
                    code: `const res = await fetch('${baseUrl}/pop', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    templateId: 'ti-infra',
    code: 'POP-TI-099',
    title: 'Backup e Restauração de Banco de Dados',
  }),
});

const { filename, envelope, markdown } = await res.json();
console.log(filename, envelope.schema);`,
                  },
                  {
                    id: 'python',
                    label: 'Python',
                    code: `import requests

resp = requests.post(
    "${baseUrl}/pop",
    json={
        "templateId": "ti-infra",
        "code": "POP-TI-099",
        "title": "Backup e Restauração de Banco de Dados",
    },
)
data = resp.json()
print(data["filename"], data["envelope"]["schema"])`,
                  },
                ]}
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                2. Gerar PDF A4 binário direto via <code className="text-sky-600 dark:text-sky-400">POST /api/pdf</code>
              </h2>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Para baixar o PDF pronto direto pela API HTTP (sem navegador e sem MCP local), envie o mesmo JSON para <code>/api/pdf?download=true</code>. Modo Manual também aceita <code>intro</code>, <code>audience</code>, <code>requirements</code>, <code>chapters</code> e <code>faq</code>.
              </p>
              <CodeBlock
                title="Gerar PDF A4 via API HTTP"
                tabs={[
                  {
                    id: 'curl',
                    label: 'cURL',
                    code: `curl -X POST "${baseUrl}/pdf?download=true" \\
  -H "Content-Type: application/json" \\
  -o documento.pdf \\
  -d '{
    "documentType": "manual",
    "layoutId": "manual-editorial",
    "title": "Manual Rápido de Operação",
    "intro": "Padroniza o atendimento inicial.",
    "chapters": [{"title": "Conferência", "content": "Validar os dados de entrada."}]
  }'`,
                  },
                  {
                    id: 'python',
                    label: 'Python',
                    code: `import requests

r = requests.post(
    "${baseUrl}/pdf?download=true",
    json={
        "templateId": "ti-infra",
        "code": "POP-TI-099",
        "title": "Backup e Restauração",
    },
)
with open("POP-TI-099.pdf", "wb") as f:
    f.write(r.content)`,
                  },
                ]}
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                3. Download direto do arquivo <code>.json</code>
              </h2>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Adicione <code>?download=true</code> para receber diretamente o arquivo <code>genpop.document.v1</code> com header <code>Content-Disposition: attachment</code>.
              </p>
              <CodeBlock
                title="Download direto"
                tabs={[
                  {
                    id: 'curl',
                    label: 'cURL',
                    code: `curl -OJ -X POST "${baseUrl}/pop?download=true" \\
  -H "Content-Type: application/json" \\
  -d '{"code":"POP-010","title":"Abertura de Chamado N1","steps":[{"title":"Triagem","action":"Registrar impacto e prioridade."}]}'`,
                  },
                ]}
              />
            </div>
          </div>
        </div>
      );

    case 'api-overview':
      return (
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              API HTTP
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Visão Geral, Erros &amp; Limites
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              A API do GenPoP opera de forma <strong>stateless</strong> utilizando JSON puro e PDF binário sobre HTTPS, sem armazenamento em nuvem.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Limites, Fontes, Logotipo &amp; Rate Limit
            </h2>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 space-y-2">
              <p>
                <strong>Links <code>openUrl</code> / <code>pdfUrl</code>:</strong> usam hash client-side <code>#doc=...</code> com limite de <strong>12.000 caracteres</strong> em base64url. Documentos maiores omitem os links com aviso em <code>warnings[]</code> — nesses casos use <code>POST /api/pdf</code> ou importe o arquivo <code>.json</code>.
              </p>
              <p>
                <strong><code>logoBase64</code> (PNG/JPEG):</strong> preservado no envelope <code>genpop.document.v1</code> e renderizado no Web App e MCP Local (<code>@react-pdf/renderer</code>), mas <strong>ignorado</strong> no PDF leve de <code>POST /api/pdf</code>.
              </p>
              <p>
                <strong>Fontes &amp; caracteres no <code>POST /api/pdf</code>:</strong> utiliza fontes padrão <code>Helvetica</code> e <code>Courier</code> (WinAnsi, PT-BR completo). Emojis e símbolos fora de Win-1252 são convertidos para <code>?</code> no PDF HTTP.
              </p>
              <p>
                <strong>Payload &amp; Rate Limit:</strong> sem rate-limit fixo da aplicação e sem autenticação obrigatória; payloads JSON recomendados até <strong>~1 MB</strong> (sujeito aos limites padrão da borda HTTP).
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40 space-y-2">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Base URL ativa
            </p>
            <code className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {baseUrl}
            </code>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                <Lock className="h-3.5 w-3.5 text-emerald-500" />
                Autenticação &amp; CORS
              </div>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Atualmente os endpoints são abertos (sem chave obrigatória) e respondem com{' '}
                <code>Access-Control-Allow-Origin: *</code> e suporte a preflight <code>OPTIONS</code>.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                <FileText className="h-3.5 w-3.5 text-sky-500" />
                Formato de PDF
              </div>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Envie para <code>POST /api/pdf</code> (ou <code>POST /api/pop?format=pdf</code>) para obter o{' '}
                <strong>binário <code>.pdf</code></strong> direto via HTTP, use os links <code>openUrl</code> /{' '}
                <code>pdfUrl</code> retornados em <code>POST /api/pop</code>, ou utilize o{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('mcp-tools')}
                  className="underline cursor-pointer"
                >
                  MCP Server Local (<code>genpop_export_pdf</code>)
                </button>.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Códigos de Resposta HTTP
            </h2>
            <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Código</th>
                    <th className="px-4 py-2.5 font-semibold">Significado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 bg-white dark:divide-zinc-800 dark:bg-zinc-950/40">
                  <tr>
                    <td className="px-4 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      200 OK
                    </td>
                    <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">
                      Operação concluída; JSON normalizado retornado.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-mono font-semibold text-zinc-600 dark:text-zinc-300">
                      204 No Content
                    </td>
                    <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">
                      Resposta padrão para preflight CORS (<code>OPTIONS</code>).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-mono font-semibold text-amber-600 dark:text-amber-400">
                      400 Bad Request
                    </td>
                    <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">
                      Corpo vazio, JSON malformado ou campos estruturais ausentes.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-mono font-semibold text-red-600 dark:text-red-400">
                      404 Not Found
                    </td>
                    <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">
                      Modelo solicitado em <code>?id=...</code> não existe.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );

    case 'endpoint-health':
      return (
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <MethodBadge method="GET" />
              <code className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                /health
              </code>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Status da API
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Verifica disponibilidade do serviço, schema ativo e lista de endpoints disponíveis.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <ParamTable
                title="Query Parameters"
                params={[
                  {
                    name: '—',
                    type: 'nenhum',
                    description: 'Este endpoint não requer parâmetros de entrada.',
                  },
                ]}
              />
            </div>

            <CodeBlock
              title="GET /api/health"
              tabs={[
                {
                  id: 'curl',
                  label: 'cURL',
                  code: `curl "${baseUrl}/health"`,
                },
                {
                  id: 'js',
                  label: 'JavaScript',
                  code: `const res = await fetch('${baseUrl}/health');
const data = await res.json();`,
                },
                {
                  id: 'resp',
                  label: 'Resposta 200',
                  code: `{
  "ok": true,
  "service": "genpop-api",
  "apiVersion": "1.2.0",
  "schema": "genpop.document.v1",
  "stateless": true,
  "docs": "https://docs.pop.eipiai.uk",
  "llmsTxt": "https://docs.pop.eipiai.uk/llms.txt",
  "openapi": "https://pop.eipiai.uk/api/openapi.json",
  "mcpDiscovery": "https://pop.eipiai.uk/.well-known/mcp.json",
  "endpoints": [
    "GET /api/health",
    "GET /api/templates",
    "POST /api/pop",
    "POST /api/pdf",
    "POST /api/validate",
    "GET /api/openapi.json"
  ]
}`,
                },
              ]}
            />
          </div>
        </div>
      );

    case 'endpoint-templates':
      return (
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <MethodBadge method="GET" />
              <code className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                /templates
              </code>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Listar Modelos
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Lista os modelos institucionais (4 de POP ou 3 de Manual) ou retorna o JSON completo e Markdown de um modelo específico quando informado <code>?id=</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <ParamTable
              title="Query Parameters"
              params={[
                {
                  name: 'type',
                  type: "'pop' | 'manual' | 'all'",
                  defaultValue: "'pop'",
                  description:
                    'Filtra a listagem por tipo quando ?id não é informado. Use manual para os 3 modelos de Manual ou all para todos os 7.',
                },
                {
                  name: 'id',
                  type: "'blank' | 'ti-infra' | 'admin-rh' | 'operacoes-atendimento' | 'manual-blank' | 'manual-sistema' | 'manual-onboarding'",
                  description:
                    'Opcional. Quando informado, devolve o documento completo (envelope genpop.document.v1) e sua versão Markdown.',
                },
              ]}
            />

            <CodeBlock
              title="GET /api/templates"
              tabs={[
                {
                  id: 'curl',
                  label: 'cURL',
                  code: `# Listar modelos de POP (padrão) ou Manuais
curl "${baseUrl}/templates"
curl "${baseUrl}/templates?type=manual"
curl "${baseUrl}/templates?type=all"

# Obter modelo específico completo
curl "${baseUrl}/templates?id=ti-infra"
curl "${baseUrl}/templates?id=manual-sistema"`,
                },
                {
                  id: 'js',
                  label: 'JavaScript',
                  code: `const res = await fetch('${baseUrl}/templates?id=ti-infra');
const { filename, envelope, markdown } = await res.json();`,
                },
                {
                  id: 'resp',
                  label: 'Resposta 200',
                  code: `{
  "ok": true,
  "templates": [
    { "id": "blank", "name": "Em Branco", "badge": "Base Limpa" },
    { "id": "ti-infra", "name": "TI & Infraestrutura", "badge": "POP-TI-001" },
    { "id": "admin-rh", "name": "Administrativo / RH", "badge": "POP-RH-004" },
    { "id": "operacoes-atendimento", "name": "Atendimento / Operações", "badge": "POP-OP-012" }
  ]
}`,
                },
              ]}
            />
          </div>
        </div>
      );

    case 'endpoint-pop':
      return (
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <MethodBadge method="POST" />
              <code className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                /pop
              </code>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Criar / Normalizar POP
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Recebe dados estruturados de um POP (com ou sem <code>templateId</code>), gera IDs únicos para documento, etapas, callouts e exceções, e retorna o envelope oficial <code>genpop.document.v1</code> pronto para importar no GenPoP Web ou exportar via MCP.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-6">
              <ParamTable
                title="Query Parameters"
                params={[
                  {
                    name: 'format',
                    type: "'json' | 'pdf'",
                    defaultValue: "'json'",
                    description:
                      'json (padrão) ou pdf (retorna application/pdf direto; para PDF dedicado recomenda-se POST /api/pdf).',
                  },
                  {
                    name: 'download',
                    type: "'true' | 'false'",
                    defaultValue: "'false'",
                    description:
                      'Matriz format × download: format=json&download=true baixa apenas o envelope .json; format=pdf&download=true baixa o .pdf como anexo.',
                  },
                ]}
              />
              <ParamTable title="Body Parameters (JSON)" params={POP_CREATE_PARAMS} />
            </div>

            <div className="xl:sticky xl:top-20">
              <CodeBlock
                title="POST /api/pop"
                tabs={[
                  {
                    id: 'curl',
                    label: 'cURL',
                    code: `curl -X POST "${baseUrl}/pop" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(SAMPLE_CREATE_BODY, null, 2)}'`,
                  },
                  {
                    id: 'js',
                    label: 'JavaScript',
                    code: `const res = await fetch('${baseUrl}/pop', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(${JSON.stringify(SAMPLE_CREATE_BODY, null, 2)}),
});

const data = await res.json();
// data.envelope -> compatível com "Abrir Arquivo (.json)"`,
                  },
                  {
                    id: 'python',
                    label: 'Python',
                    code: `import requests

payload = ${JSON.stringify(SAMPLE_CREATE_BODY, null, 2)}
res = requests.post("${baseUrl}/pop", json=payload)
data = res.json()`,
                  },
                  {
                    id: 'resp',
                    label: 'Resposta 200',
                    code: `{
  "ok": true,
  "filename": "POP-TI-042_v1.0.json",
  "schema": "genpop.document.v1",
  "warnings": [],
  "openUrl": "https://pop.eipiai.uk/#doc=...",
  "pdfUrl": "https://pop.eipiai.uk/#doc=...&export=pdf",
  "envelope": {
    "schema": "genpop.document.v1",
    "exportedAt": "2026-12-16T15:30:00.000Z",
    "document": {
      "id": "pop-...",
      "documentType": "pop",
      "code": "POP-TI-042",
      "title": "Rotação Trimestral de Chaves e Credenciais de Serviço",
      "steps": [ ... ]
    }
  },
  "markdown": "# POP-TI-042 — Rotação Trimestral..."
}`,
                  },
                ]}
              />
            </div>
          </div>
        </div>
      );

    case 'endpoint-pdf':
      return (
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <MethodBadge method="POST" />
              <code className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                /pdf
              </code>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Gerar PDF A4 Binário
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Recebe os mesmos parâmetros de <code>POST /api/pop</code> (ou um envelope{' '}
              <code>genpop.document.v1</code>) e devolve diretamente o arquivo binário{' '}
              <code>application/pdf</code> em folha A4 vetorial (com fontes <code>Helvetica</code> e{' '}
              <code>Courier</code>, suporte completo a acentuação PT-BR, modo <code>pop</code> e modo{' '}
              <code>manual</code>), sem armazenamento em nuvem.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <ParamTable
              title="Query & Body"
              params={[
                {
                  name: 'download',
                  type: "'true' | 'false'",
                  defaultValue: "'false'",
                  description:
                    'Quando true, usa Content-Disposition: attachment; caso contrário, inline.',
                },
                {
                  name: 'Body JSON',
                  type: 'CreatePOPInput | POPExportEnvelope',
                  required: true,
                  description:
                    'Aceita os mesmos campos de POST /api/pop ou um envelope exportado do GenPoP.',
                },
              ]}
            />

            <CodeBlock
              title="POST /api/pdf"
              tabs={[
                {
                  id: 'curl',
                  label: 'cURL',
                  code: `curl -X POST "${baseUrl}/pdf?download=true" \\
  -H "Content-Type: application/json" \\
  -o manual.pdf \\
  -d '{
    "documentType": "manual",
    "layoutId": "manual-editorial",
    "primaryColor": "#3E2723",
    "title": "Manual Rápido de Operação",
    "steps": [
      {
        "title": "Primeiro Passo",
        "action": "Validar parâmetros iniciais antes da execução."
      }
    ]
  }'`,
                },
                {
                  id: 'python',
                  label: 'Python',
                  code: `import requests

r = requests.post(
    "${baseUrl}/pdf",
    json={"documentType": "manual", "title": "Manual de Café", "steps": [{"title": "Preparo", "action": "Aquecer água."}]},
)
with open("manual.pdf", "wb") as f:
    f.write(r.content)`,
                },
                {
                  id: 'resp',
                  label: 'Headers 200 / Erro 400',
                  code: `HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="MANUAL-RAPIDO-DE-OPERACAO_v1.0.pdf"
X-GenPoP-Warnings: ["Campo desconhecido \\"foo\\" ignorado na normalizacao."]

# Em caso de payload inválido (HTTP 400):
{
  "ok": false,
  "error": "Informe ao menos \\"templateId\\", \\"title\\", \\"code\\" ou \\"steps\\"."
}`,
                },
              ]}
            />
          </div>
        </div>
      );

    case 'full-reference': {
      const sections: DocPageId[] = [
        'quickstart',
        'api-overview',
        'endpoint-health',
        'endpoint-templates',
        'endpoint-pop',
        'endpoint-pdf',
        'endpoint-validate',
        'mcp-setup',
        'mcp-tools',
        'schema-pop',
      ];
      return (
        <div className="space-y-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Visão Consolidada
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Referência Completa (1 Página)
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Toda a documentação da API HTTP, geração de PDF binário, MCP Server e schema{' '}
              <code>genpop.document.v1</code> reunida em um único carregamento.
            </p>
          </div>

          {sections.map((sectionId) => (
            <section
              key={sectionId}
              id={sectionId}
              className="border-t border-zinc-200 pt-10 dark:border-zinc-800/80"
            >
              <DocPages
                pageId={sectionId}
                baseUrl={baseUrl}
                onNavigate={onNavigate}
              />
            </section>
          ))}
        </div>
      );
    }

    case 'endpoint-validate':
      return (
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <MethodBadge method="POST" />
              <code className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                /validate
              </code>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Validar POP
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Verifica se um JSON gerado por um agente (seja um documento cru ou um envelope <code>genpop.document.v1</code>) atende à estrutura esperada e retorna avisos de normalização.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <ParamTable
              title="Body Parameters"
              params={[
                {
                  name: 'document | POPDocument',
                  type: 'object',
                  required: true,
                  description:
                    'Objeto POPDocument direto ou envelope { schema: "genpop.document.v1", document: { ... } }.',
                },
              ]}
            />

            <CodeBlock
              title="POST /api/validate"
              tabs={[
                {
                  id: 'curl',
                  label: 'cURL',
                  code: `curl -X POST "${baseUrl}/validate" \\
  -H "Content-Type: application/json" \\
  -d '{
    "code": "POP-VAL-01",
    "title": "Conferência de Payload",
    "steps": [{ "title": "Checar", "action": "Validar campos." }]
  }'`,
                },
                {
                  id: 'resp',
                  label: 'Resposta 200',
                  code: `{
  "ok": true,
  "valid": true,
  "filename": "POP-VAL-01_v1.0.json",
  "warnings": [],
  "envelope": {
    "schema": "genpop.document.v1",
    "exportedAt": "2026-12-16T15:30:00.000Z",
    "document": { ... }
  },
  "markdown": "# POP-VAL-01 — Conferência de Payload\\n..."
}`,
                },
              ]}
            />
          </div>
        </div>
      );

    case 'mcp-setup':
      return (
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              MCP Server Local
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Instalação &amp; Clientes
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              O código do servidor MCP fica disponível no repositório público{' '}
              <a
                href="https://github.com/anddoom/genpop/tree/main/mcp"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-zinc-400 underline-offset-4 hover:text-zinc-900 dark:hover:text-white"
              >
                github.com/anddoom/genpop (pasta <code>mcp/</code>)
              </a>{' '}
              e executa localmente via <code>stdio</code> sem enviar dados para fora da sua máquina, reutilizando o motor <code>@react-pdf/renderer</code> para gerar PDFs A4 idênticos aos do GenPoP Web (inclusive com <code>logoBase64</code>).
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              1. Registrar direto via npm (1 linha — recomendado)
            </h2>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Publicado em{' '}
              <a
                href="https://www.npmjs.com/package/genpop-mcp"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-zinc-400 underline-offset-4 hover:text-zinc-900 dark:hover:text-white"
              >
                npmjs.com/package/genpop-mcp
              </a>{' '}
              (requer Node.js &ge; 20). Sem clonar ou compilar nada:
            </p>
            <CodeBlock
              title="mcp_config.json (Antigravity, Claude Desktop, Cursor)"
              tabs={[
                {
                  id: 'json',
                  label: 'JSON (npx)',
                  code: `{
  "mcpServers": {
    "genpop": {
      "command": "npx",
      "args": ["-y", "genpop-mcp"]
    }
  }
}`,
                },
              ]}
            />
          </div>

          <div className="space-y-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              2. Alternativa: compilar pelo código-fonte (GitHub)
            </h2>
            <CodeBlock
              title="Terminal (Bash / PowerShell)"
              tabs={[
                {
                  id: 'bash',
                  label: 'Shell',
                  code: `git clone https://github.com/anddoom/genpop.git
cd genpop
npm install
cd mcp
npm install
npm run build
# Gera: <caminho-do-genpop>/mcp/dist/index.mjs`,
                },
                {
                  id: 'json-local',
                  label: 'mcp_config.json (local)',
                  code: `{
  "mcpServers": {
    "genpop": {
      "command": "node",
      "args": ["/caminho/para/genpop/mcp/dist/index.mjs"]
    }
  }
}`,
                },
              ]}
            />
          </div>
        </div>
      );

    case 'mcp-tools':
      return (
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              MCP Server Local
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Tools Disponíveis (5)
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Todas as tools validam entradas com Zod e mantêm compatibilidade total com os arquivos <code>.json</code> e <code>.pdf</code> do GenPoP Web.
            </p>
          </div>

          <div className="space-y-6">
            {[
              {
                name: 'genpop_list_templates',
                desc: 'Lista os modelos POP (4) e Manual (3), ou retorna o JSON completo de um template específico (templateId).',
                example: `{ "type": "all", "templateId": "ti-infra" }`,
              },
              {
                name: 'genpop_create_pop',
                desc: 'Cria um POP ou Manual normalizado (genpop.document.v1, com aliases de Manual) e grava opcionalmente em outputJsonPath.',
                example: `{
  "code": "POP-INF-03",
  "title": "Reinicialização Segura de Cluster",
  "layoutId": "modern-cards",
  "steps": [{ "title": "Drenar nós", "action": "Executar drenagem antes de reiniciar." }],
  "outputJsonPath": "./pops/POP-INF-03.json"
}`,
              },
              {
                name: 'genpop_validate_pop',
                desc: 'Valida e normaliza um POP recebido por inputJsonPath, jsonText ou objeto document.',
                example: `{ "inputJsonPath": "./pops/POP-INF-03.json" }`,
              },
              {
                name: 'genpop_render_markdown',
                desc: 'Converte qualquer POP ou arquivo .json para Markdown estruturado.',
                example: `{ "inputJsonPath": "./pops/POP-INF-03.json" }`,
              },
              {
                name: 'genpop_export_pdf',
                desc: 'Renderiza um arquivo PDF A4 vetorial real (texto selecionável, cabeçalho repetido e Página X de Y) diretamente em outputPdfPath, sem navegador.',
                example: `{
  "inputJsonPath": "./pops/POP-INF-03.json",
  "outputPdfPath": "./pops/POP-INF-03.pdf"
}`,
              },
            ].map((tool) => (
              <div
                key={tool.name}
                className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {tool.name}
                  </code>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    MCP Tool
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {tool.desc}
                </p>
                <CodeBlock
                  title="Exemplo de argumentos"
                  tabs={[{ id: 'json', label: 'JSON', code: tool.example }]}
                />
              </div>
            ))}
          </div>
        </div>
      );

    case 'schema-pop':
      return (
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Referência de Dados
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Schema POPDocument (<code>genpop.document.v1</code>)
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Todos os arquivos exportados pela API, pelo MCP ou pelo botão <em>Backup (.json)</em> seguem o envelope <code>genpop.document.v1</code>.
            </p>
          </div>

          <CodeBlock
            title="Tipagem TypeScript (src/types/pop.ts)"
            tabs={[
              {
                id: 'ts',
                label: 'TypeScript',
                code: `export type DocumentType = 'pop' | 'manual';
export type LayoutId =
  | 'classic-institutional'
  | 'modern-cards'
  | 'manual-editorial'
  | 'manual-modern';
export type DocumentStatus = 'Rascunho' | 'Em Revisão' | 'Vigente' | 'Obsoleto';
export type CalloutType = 'warning' | 'example' | 'tip';

export interface StepBlock {
  id: string;
  title: string;
  role?: string;
  action: string;
  substeps: string[];
  callouts: Array<{ id: string; type: CalloutType; content: string }>;
}

export interface ExceptionItem {
  id: string;
  scenario: string;
  action: string;
  escalation: string;
}

export interface POPDocument {
  id: string;
  updatedAt: string;
  documentType?: DocumentType;
  layoutId: LayoutId;
  primaryColor: string;
  logoBase64: string | null;
  organizationName: string;
  code: string;
  title: string;
  subtitle?: string;
  version: string;
  status: DocumentStatus;
  effectiveDate: string;
  reviewDate: string;
  department: string;
  author: string;
  approver: string;
  classification: string;
  objective: string;
  applicability: string;
  prerequisites: string[];
  steps: StepBlock[];
  exceptions: ExceptionItem[];
  completionCriteria: string;
}`,
              },
            ]}
          />

          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 space-y-2">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              Modo Manual (<code>documentType: &quot;manual&quot;</code>) — Mapeamento e Aliases Aceitos
            </p>
            <p>
              Na API, você pode enviar os campos canônicos ou os aliases intuitivos de Manual:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><code>objective</code> ← <code>intro</code> / <code>introduction</code> (<em>Introdução</em>)</li>
              <li><code>applicability</code> ← <code>audience</code> / <code>targetAudience</code> (<em>Público-alvo</em>)</li>
              <li><code>prerequisites</code> ← <code>requirements</code> (<em>Antes de Começar</em>)</li>
              <li><code>steps</code> ← <code>chapters</code> / <code>sections</code> (<em>Capítulos</em>; aceita <code>content</code>/<code>description</code>/<code>body</code> em <code>action</code> e <code>items</code> em <code>substeps</code>)</li>
              <li><code>exceptions</code> ← <code>faq</code> / <code>troubleshooting</code> (<em>FAQ</em>; aceita <code>question</code>/<code>problem</code>, <code>answer</code>/<code>solution</code>, <code>contact</code>/<code>support</code>)</li>
            </ul>
          </div>

          <ParamTable title="Campos do POPDocument" params={POP_CREATE_PARAMS} />
        </div>
      );
  }
}

