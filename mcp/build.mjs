import { copyFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const mcpDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(mcpDir, '..');

function findFontFile(pkg, file) {
  const candidates = [
    resolve(mcpDir, 'node_modules', pkg, 'files', file),
    resolve(repoRoot, 'node_modules', pkg, 'files', file),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    throw new Error(`Fonte não encontrada: ${pkg}/files/${file}`);
  }
  return found;
}

await build({
  entryPoints: [resolve(mcpDir, 'src/index.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  jsx: 'automatic',
  packages: 'external',
  outfile: resolve(mcpDir, 'dist/index.mjs'),
  banner: {
    js: '#!/usr/bin/env node',
  },
});

const fontsOutDir = resolve(mcpDir, 'fonts');
await mkdir(fontsOutDir, { recursive: true });

const requiredFonts = [
  ['@fontsource/inter', 'inter-latin-400-normal.woff'],
  ['@fontsource/inter', 'inter-latin-400-italic.woff'],
  ['@fontsource/inter', 'inter-latin-500-normal.woff'],
  ['@fontsource/inter', 'inter-latin-600-normal.woff'],
  ['@fontsource/inter', 'inter-latin-700-normal.woff'],
  ['@fontsource/jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff'],
  ['@fontsource/jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff'],
];

for (const [pkg, file] of requiredFonts) {
  await copyFile(findFontFile(pkg, file), resolve(fontsOutDir, file));
}

console.log(`MCP compilado em dist/index.mjs com ${requiredFonts.length} fontes em fonts/`);
