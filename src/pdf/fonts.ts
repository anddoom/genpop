import { Font } from '@react-pdf/renderer';
import inter400 from '@fontsource/inter/files/inter-latin-400-normal.woff?url';
import inter400Italic from '@fontsource/inter/files/inter-latin-400-italic.woff?url';
import inter500 from '@fontsource/inter/files/inter-latin-500-normal.woff?url';
import inter600 from '@fontsource/inter/files/inter-latin-600-normal.woff?url';
import inter700 from '@fontsource/inter/files/inter-latin-700-normal.woff?url';
import jbMono400 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff?url';
import jbMono500 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url';

let registered = false;

export function ensurePdfFontsRegistered(): void {
  if (registered) return;
  registered = true;

  Font.register({
    family: 'Inter',
    fonts: [
      { src: inter400, fontWeight: 400, fontStyle: 'normal' },
      { src: inter400Italic, fontWeight: 400, fontStyle: 'italic' },
      { src: inter500, fontWeight: 500, fontStyle: 'normal' },
      { src: inter600, fontWeight: 600, fontStyle: 'normal' },
      { src: inter700, fontWeight: 700, fontStyle: 'normal' },
    ],
  });

  Font.register({
    family: 'JetBrainsMono',
    fonts: [
      { src: jbMono400, fontWeight: 400, fontStyle: 'normal' },
      { src: jbMono500, fontWeight: 500, fontStyle: 'normal' },
    ],
  });

  // Evita hifenização em inglês em palavras em português
  Font.registerHyphenationCallback((word) => [word]);
}
