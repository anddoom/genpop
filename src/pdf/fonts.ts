import { Font } from '@react-pdf/renderer';

let registered = false;

/**
 * Configura hifenizacao e fontes padrao (Helvetica e Courier) alinhadas ao motor PDF da API.
 */
export function ensurePdfFontsRegistered(): void {
  if (registered) return;
  registered = true;

  // Evita hifenizacao automatica em palavras em portugues
  Font.registerHyphenationCallback((word) => [word]);
}
