# GenPoP MCP Server (`stdio`)

Servidor MCP local para criação, validação, renderização Markdown e exportação em **PDF A4 vetorial** (com suporte a `POP` e `Manual`, inclusive `logoBase64`) usando `@react-pdf/renderer`.

## Instalação a partir do GitHub

O servidor reutiliza os tipos, templates e componentes PDF da raiz do repositório:

```bash
git clone https://github.com/anddoom/genpop.git
cd genpop
npm install
cd mcp
npm install
npm run build
# Gera: dist/index.mjs
```

## Configuração no Cliente MCP (Antigravity, Claude Desktop, Cursor)

Substitua `/caminho/para/genpop` pelo diretório onde você clonou o repositório:

```json
{
  "mcpServers": {
    "genpop": {
      "command": "node",
      "args": ["/caminho/para/genpop/mcp/dist/index.mjs"]
    }
  }
}
```

## Tools Disponíveis (5)

- `genpop_list_templates` — Lista modelos POP (4) e Manual (3), ou retorna um `templateId` completo.
- `genpop_create_pop` — Cria/normaliza POP ou Manual (`genpop.document.v1`), aceita aliases de Manual (`intro`, `audience`, `requirements`, `chapters`, `faq`) e salva `.json` opcionalmente.
- `genpop_validate_pop` — Valida JSON em arquivo, string ou objeto e reporta `warnings`.
- `genpop_render_markdown` — Converte POP ou Manual para Markdown estruturado.
- `genpop_export_pdf` — Renderiza PDF A4 vetorial real em `outputPdfPath` (incluindo `logoBase64`).
