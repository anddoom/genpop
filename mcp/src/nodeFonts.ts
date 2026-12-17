import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Font } from '@react-pdf/renderer';

let registered = false;

function resolveFontDirs(): { interDir: string; monoDir: string } {
  const here = dirname(fileURLToPath(import.meta.url));
  const bundledFontsDirs = [
    resolve(here, '../fonts'),
    resolve(here, 'fonts'),
  ];
  for (const dir of bundledFontsDirs) {
    if (existsSync(resolve(dir, 'inter-latin-400-normal.woff'))) {
      return { interDir: dir, monoDir: dir };
    }
  }

  const rootCandidates = [
    resolve(here, '../..'),
    resolve(here, '..'),
    process.cwd(),
  ];
  for (const dir of rootCandidates) {
    if (existsSync(resolve(dir, 'node_modules/@fontsource/inter'))) {
      return {
        interDir: resolve(dir, 'node_modules/@fontsource/inter/files'),
        monoDir: resolve(dir, 'node_modules/@fontsource/jetbrains-mono/files'),
      };
    }
  }

  throw new Error(
    'Não foi possível localizar as fontes PDF (fonts/ ou node_modules/@fontsource/inter).'
  );
}

export function ensureNodePdfFontsRegistered(): void {
  if (registered) return;
  registered = true;

  const { interDir, monoDir } = resolveFontDirs();

  Font.register({
    family: 'Inter',
    fonts: [
      { src: resolve(interDir, 'inter-latin-400-normal.woff'), fontWeight: 400, fontStyle: 'normal' },
      { src: resolve(interDir, 'inter-latin-400-italic.woff'), fontWeight: 400, fontStyle: 'italic' },
      { src: resolve(interDir, 'inter-latin-500-normal.woff'), fontWeight: 500, fontStyle: 'normal' },
      { src: resolve(interDir, 'inter-latin-600-normal.woff'), fontWeight: 600, fontStyle: 'normal' },
      { src: resolve(interDir, 'inter-latin-700-normal.woff'), fontWeight: 700, fontStyle: 'normal' },
    ],
  });

  Font.register({
    family: 'JetBrainsMono',
    fonts: [
      { src: resolve(monoDir, 'jetbrains-mono-latin-400-normal.woff'), fontWeight: 400, fontStyle: 'normal' },
      { src: resolve(monoDir, 'jetbrains-mono-latin-500-normal.woff'), fontWeight: 500, fontStyle: 'normal' },
    ],
  });

  // Mantém quebra natural de palavras em português
  Font.registerHyphenationCallback((word) => [word]);
}
