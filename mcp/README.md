# GenPoP MCP Server (`stdio`)

Servidor MCP local para criação, validação, renderização Markdown e exportação em **PDF A4 vetorial** (com suporte a `POP` e `Manual`, inclusive `logoBase64`) usando `@react-pdf/renderer`.

## Uso Rápido via npm (`npx`, recomendado — Node.js >= 20)

Configure direto no Antigravity, Claude Desktop ou Cursor (`mcp_config.json`), sem precisar clonar:

```json
{
  "mcpServers": {
    "genpop": {
      "command": "npx",
      "args": ["-y", "genpop-mcp"]
    }
  }
}
```

## Alternativa: Compilação pelo Código-Fonte (GitHub)

```bash
git clone https://github.com/anddoom/genpop.git
cd genpop
npm install
cd mcp
npm install
npm run build
# Gera: dist/index.mjs + fonts/
```

## Tools Disponíveis (5)

- `genpop_list_templates` — Lista modelos POP (4) e Manual (3), ou retorna um `templateId` completo.
- `genpop_create_pop` — Cria/normaliza POP ou Manual (`genpop.document.v1`), aceita aliases de Manual (`intro`, `audience`, `requirements`, `chapters`, `faq`) e salva `.json` opcionalmente.
- `genpop_validate_pop` — Valida JSON em arquivo, string ou objeto e reporta `warnings`.
- `genpop_render_markdown` — Converte POP ou Manual para Markdown estruturado.
- `genpop_export_pdf` — Renderiza PDF A4 vetorial real em `outputPdfPath` (incluindo `logoBase64`).
