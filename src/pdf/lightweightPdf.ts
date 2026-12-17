import type { POPDocument } from '../types/pop';
import { formatDateBR } from '../utils/id';

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 40;
const MARGIN_TOP = 40;
const MARGIN_BOTTOM = 46;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

type PdfFontId = 'F1' | 'F2' | 'F3' | 'F4';
type RgbTuple = [number, number, number];

const WIN1252_EXTRA = new Map<number, number>([
  [0x20ac, 0x80],
  [0x201a, 0x82],
  [0x0192, 0x83],
  [0x201e, 0x84],
  [0x2026, 0x85],
  [0x2020, 0x86],
  [0x2021, 0x87],
  [0x02c6, 0x88],
  [0x2030, 0x89],
  [0x0160, 0x8a],
  [0x2039, 0x8b],
  [0x0152, 0x8c],
  [0x017d, 0x8e],
  [0x2018, 0x91],
  [0x2019, 0x92],
  [0x201c, 0x93],
  [0x201d, 0x94],
  [0x2022, 0x95],
  [0x2013, 0x96],
  [0x2014, 0x97],
  [0x02dc, 0x98],
  [0x2122, 0x99],
  [0x0161, 0x9a],
  [0x203a, 0x9b],
  [0x0153, 0x9c],
  [0x017e, 0x9e],
  [0x0178, 0x9f],
]);

function normalizeText(input: string): string {
  return String(input ?? '')
    .replaceAll('\u2192', '->')
    .replaceAll('\u2190', '<-')
    .replaceAll('\u202f', ' ')
    .replaceAll('\u00a0', ' ');
}

function encodeWinAnsiPdfBytes(text: string): number[] {
  const clean = normalizeText(text);
  const bytes: number[] = [];
  for (const ch of clean) {
    const code = ch.codePointAt(0) ?? 0x3f;
    if (code >= 0x20 && code <= 0x7e) {
      bytes.push(code);
    } else if (code >= 0xa0 && code <= 0xff) {
      bytes.push(code);
    } else {
      const mapped = WIN1252_EXTRA.get(code);
      bytes.push(mapped ?? 0x3f);
    }
  }
  return bytes;
}

function toPdfLiteral(text: string): string {
  const bytes = encodeWinAnsiPdfBytes(text);
  let out = '(';
  for (const b of bytes) {
    if (b === 0x28 || b === 0x29 || b === 0x5c) {
      out += '\\' + String.fromCharCode(b);
    } else if (b < 0x20 || b > 0x7e) {
      out += '\\' + b.toString(8).padStart(3, '0');
    } else {
      out += String.fromCharCode(b);
    }
  }
  out += ')';
  return out;
}

const HELV_NARROW = new Set('ijlI!.,:;\'"`| ');
const HELV_SEMI_NARROW = new Set('frt()-/[]{}1');
const HELV_WIDE = new Set('mwMWGOQ@#%&');
const HELV_CAPS_MED = new Set('ABCDEFHJKLPNRSTUVXYZ');

function charWidthUnits(ch: string, font: PdfFontId): number {
  if (font === 'F4') return 600;
  const isBold = font === 'F2';
  const boost = isBold ? 40 : 0;
  if (ch === ' ') return 278;
  if (HELV_NARROW.has(ch)) {
    const base =
      ch === 'i' || ch === 'l' || ch === '!' || ch === '.' || ch === ','
        ? 235
        : 278;
    return base + (isBold ? 25 : 0);
  }
  if (HELV_SEMI_NARROW.has(ch)) return 350 + (isBold ? 25 : 0);
  if (HELV_WIDE.has(ch)) return (ch === 'W' || ch === 'M' ? 880 : 750) + boost;
  if (HELV_CAPS_MED.has(ch)) return 670 + boost;
  return 540 + boost;
}

function measureTextWidth(
  text: string,
  fontSize: number,
  font: PdfFontId = 'F1'
): number {
  const clean = normalizeText(text);
  let units = 0;
  for (const ch of clean) {
    units += charWidthUnits(ch, font);
  }
  return (units / 1000) * fontSize;
}

function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  font: PdfFontId = 'F1'
): string[] {
  const clean = normalizeText(text).replace(/\r\n/g, '\n');
  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (measureTextWidth(candidate, fontSize, font) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        if (measureTextWidth(word, fontSize, font) > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (measureTextWidth(chunk + ch, fontSize, font) <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function hexToRgb(hex: string): RgbTuple {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex.slice(1) : '1E3A8A';
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function mixWithWhite(rgb: RgbTuple, amount: number): RgbTuple {
  return [
    1 - (1 - rgb[0]) * amount,
    1 - (1 - rgb[1]) * amount,
    1 - (1 - rgb[2]) * amount,
  ];
}

function fmtColor(rgb: RgbTuple): string {
  return `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)}`;
}

function stringToLatin1Bytes(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rad = Math.min(r, w / 2, h / 2);
  if (rad <= 0.1) {
    return `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`;
  }
  const k = rad * 0.5523;
  const x2 = x + w;
  const y2 = y + h;
  return [
    `${(x + rad).toFixed(2)} ${y.toFixed(2)} m`,
    `${(x2 - rad).toFixed(2)} ${y.toFixed(2)} l`,
    `${(x2 - rad + k).toFixed(2)} ${y.toFixed(2)} ${x2.toFixed(2)} ${(y + rad - k).toFixed(2)} ${x2.toFixed(2)} ${(y + rad).toFixed(2)} c`,
    `${x2.toFixed(2)} ${(y2 - rad).toFixed(2)} l`,
    `${x2.toFixed(2)} ${(y2 - rad + k).toFixed(2)} ${(x2 - rad + k).toFixed(2)} ${y2.toFixed(2)} ${(x2 - rad).toFixed(2)} ${y2.toFixed(2)} c`,
    `${(x + rad).toFixed(2)} ${y2.toFixed(2)} l`,
    `${(x + rad - k).toFixed(2)} ${y2.toFixed(2)} ${x.toFixed(2)} ${(y2 - rad + k).toFixed(2)} ${x.toFixed(2)} ${(y2 - rad).toFixed(2)} c`,
    `${x.toFixed(2)} ${(y + rad).toFixed(2)} l`,
    `${x.toFixed(2)} ${(y + rad - k).toFixed(2)} ${(x + rad - k).toFixed(2)} ${y.toFixed(2)} ${(x + rad).toFixed(2)} ${y.toFixed(2)} c`,
    'h',
  ].join(' ');
}

class PdfDocBuilder {
  pages: string[][] = [[]];
  y = PAGE_H - MARGIN_TOP;

  get currentOps(): string[] {
    return this.pages[this.pages.length - 1];
  }

  newPage(): void {
    this.pages.push([]);
    this.y = PAGE_H - MARGIN_TOP;
  }

  ensureSpace(neededHeight: number): boolean {
    if (this.y - neededHeight < MARGIN_BOTTOM) {
      this.newPage();
      return true;
    }
    return false;
  }

  fillRect(x: number, yBottom: number, w: number, h: number, rgb: RgbTuple, radius = 0): void {
    this.currentOps.push(
      `q ${fmtColor(rgb)} rg ${roundedRectPath(x, yBottom, w, h, radius)} f Q`
    );
  }

  strokeRect(
    x: number,
    yBottom: number,
    w: number,
    h: number,
    rgb: RgbTuple,
    lineWidth = 0.75,
    radius = 0
  ): void {
    this.currentOps.push(
      `q ${lineWidth.toFixed(2)} w ${fmtColor(rgb)} RG ${roundedRectPath(x, yBottom, w, h, radius)} S Q`
    );
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, rgb: RgbTuple, lineWidth = 0.75): void {
    this.currentOps.push(
      `q ${lineWidth.toFixed(2)} w ${fmtColor(rgb)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`
    );
  }

  drawText(
    text: string,
    x: number,
    yBaseline: number,
    fontSize: number,
    font: PdfFontId = 'F1',
    rgb: RgbTuple = [0.06, 0.09, 0.16]
  ): void {
    this.currentOps.push(
      `BT /${font} ${fontSize.toFixed(2)} Tf ${fmtColor(rgb)} rg 1 0 0 1 ${x.toFixed(2)} ${yBaseline.toFixed(2)} Tm ${toPdfLiteral(text)} Tj ET`
    );
  }

  drawLines(
    lines: string[],
    x: number,
    startBaselineY: number,
    lineHeight: number,
    fontSize: number,
    font: PdfFontId = 'F1',
    rgb: RgbTuple = [0.12, 0.16, 0.23]
  ): number {
    let curY = startBaselineY;
    for (const line of lines) {
      if (line) {
        this.drawText(line, x, curY, fontSize, font, rgb);
      }
      curY -= lineHeight;
    }
    return curY;
  }

  buildBytes(title = 'GenPoP Document'): Uint8Array {
    const pageCount = this.pages.length;
    const pageObjIds: number[] = [];
    const contentObjIds: number[] = [];
    let nextId = 8;

    for (let i = 0; i < pageCount; i++) {
      pageObjIds.push(nextId++);
      contentObjIds.push(nextId++);
    }

    const objects = new Map<number, string>();
    objects.set(1, '<< /Type /Catalog /Pages 2 0 R >>');
    objects.set(
      2,
      `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`
    );
    objects.set(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    objects.set(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    objects.set(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>');
    objects.set(6, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
    objects.set(
      7,
      `<< /Title ${toPdfLiteral(title)} /Producer ${toPdfLiteral('GenPoP PDF Engine')} /Creator ${toPdfLiteral('GenPoP')} >>`
    );

    const fontRes = '/Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >>';

    for (let i = 0; i < pageCount; i++) {
      const stream = this.pages[i].join('\n');
      objects.set(
        pageObjIds[i],
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << ${fontRes} >> /Contents ${contentObjIds[i]} 0 R >>`
      );
      objects.set(contentObjIds[i], `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    }

    let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets: number[] = [0];
    const totalObjs = nextId - 1;
    for (let id = 1; id <= totalObjs; id++) {
      offsets.push(pdf.length);
      pdf += `${id} 0 obj\n${objects.get(id) ?? ''}\nendobj\n`;
    }

    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${totalObjs + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let id = 1; id <= totalObjs; id++) {
      pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    return stringToLatin1Bytes(pdf);
  }
}

/**
 * Gera um arquivo PDF-1.4 vetorial em A4 usando fontes padrao Helvetica e Courier
 * sem dependencias pesadas, adequado para ambientes edge (Cloudflare Pages Functions).
 */
export function renderLightweightPdf(doc: POPDocument): Uint8Array {
  const isManual =
    doc.documentType === 'manual' ||
    doc.layoutId === 'manual-editorial' ||
    doc.layoutId === 'manual-modern';
  const isModernManual = isManual && doc.layoutId === 'manual-modern';

  const accent = hexToRgb(doc.primaryColor);
  const accentSoftBg = mixWithWhite(accent, 0.06);
  const accentPillBg = mixWithWhite(accent, 0.12);
  const slate950: RgbTuple = [0.01, 0.02, 0.09];
  const slate800: RgbTuple = [0.12, 0.16, 0.23];
  const slate600: RgbTuple = [0.28, 0.33, 0.41];
  const slate500: RgbTuple = [0.39, 0.45, 0.55];
  const borderGray: RgbTuple = [0.85, 0.88, 0.92];
  const bgMuted: RgbTuple = [0.97, 0.98, 0.99];

  const b = new PdfDocBuilder();

  if (isModernManual) {
    b.fillRect(0, PAGE_H - 5, PAGE_W, 5, accent);
  }

  // --- Cabecalho ---
  if (isManual) {
    const badgeText = 'MANUAL';
    const verText = `v${doc.version || '1.0'}`;
    const eyebrow = (doc.organizationName || '').trim().toUpperCase();

    if (eyebrow) {
      b.drawText(eyebrow, MARGIN_X, b.y - 10, 8, 'F2', slate600);
    }
    if (doc.code.trim()) {
      const codeX = eyebrow
        ? MARGIN_X + measureTextWidth(eyebrow, 8, 'F2') + 10
        : MARGIN_X;
      b.drawText(doc.code.trim().toUpperCase(), codeX, b.y - 10, 8, 'F4', slate500);
    }

    const verW = measureTextWidth(verText, 7.5, 'F4') + 12;
    const badgeW = measureTextWidth(badgeText, 7.5, 'F2') + 14;
    const verX = PAGE_W - MARGIN_X - verW;
    const badgeX = verX - 5 - badgeW;
    b.fillRect(badgeX, b.y - 14, badgeW, 14, accentPillBg, 3.5);
    b.drawText(badgeText, badgeX + 7, b.y - 10, 7.5, 'F2', accent);
    b.fillRect(verX, b.y - 14, verW, 14, [0.94, 0.96, 0.98], 3.5);
    b.drawText(verText, verX + 6, b.y - 10, 7.5, 'F4', slate600);

    b.y -= 24;

    const titleLines = wrapText(doc.title.trim() || 'Manual Operacional', CONTENT_W, 17, 'F2');
    for (const line of titleLines) {
      b.drawText(line, MARGIN_X, b.y - 14, 17, 'F2', slate950);
      b.y -= 21;
    }

    if ((doc.subtitle ?? '').trim()) {
      b.y -= 2;
      const subLines = wrapText((doc.subtitle ?? '').trim(), CONTENT_W, 10, 'F1');
      for (const line of subLines) {
        b.drawText(line, MARGIN_X, b.y - 9, 10, 'F1', slate600);
        b.y -= 13.5;
      }
    }

    const metaParts = [
      doc.department.trim() || null,
      doc.author.trim() ? `Autor: ${doc.author.trim()}` : null,
      doc.effectiveDate.trim() ? `Data: ${formatDateBR(doc.effectiveDate)}` : null,
    ].filter((x): x is string => Boolean(x));

    if (metaParts.length > 0) {
      b.y -= 2;
      b.drawText(metaParts.join('  •  '), MARGIN_X, b.y - 8, 8, 'F1', slate500);
      b.y -= 12;
    }

    b.y -= 5;
    b.drawLine(MARGIN_X, b.y, PAGE_W - MARGIN_X, b.y, accent, 1.6);
    b.y -= 16;
  } else {
    // Cabecalho Institucional POP
    const codeText = (doc.code || 'POP').trim().toUpperCase();
    const verText = `v${doc.version || '1.0'} • ${doc.status}`;
    const orgName = doc.organizationName.trim().toUpperCase();
    const titleLines = wrapText(
      doc.title.trim() || 'Procedimento Operacional Padrão',
      CONTENT_W - 24,
      13.5,
      'F2'
    );
    const headerH = 26 + titleLines.length * 16 + (orgName ? 12 : 0) + 16;
    const headerBottom = b.y - headerH;

    b.fillRect(MARGIN_X, headerBottom, CONTENT_W, headerH, accentSoftBg, 4);
    b.fillRect(MARGIN_X, headerBottom, 4, headerH, accent, 2);

    const codeW = measureTextWidth(codeText, 8, 'F4') + 14;
    b.fillRect(MARGIN_X + 12, b.y - 19, codeW, 14, accent, 3);
    b.drawText(codeText, MARGIN_X + 19, b.y - 15, 8, 'F4', [1, 1, 1]);

    const statusW = measureTextWidth(verText, 7.5, 'F1') + 12;
    b.fillRect(MARGIN_X + 18 + codeW, b.y - 19, statusW, 14, [1, 1, 1], 3);
    b.drawText(verText, MARGIN_X + 24 + codeW, b.y - 15, 7.5, 'F1', slate600);

    let ty = b.y - 26;
    if (orgName) {
      b.drawText(orgName, MARGIN_X + 12, ty - 7, 7.5, 'F2', slate500);
      ty -= 12;
    }
    for (const tl of titleLines) {
      b.drawText(tl, MARGIN_X + 12, ty - 12, 13.5, 'F2', slate950);
      ty -= 16;
    }

    const popMeta = [
      doc.department.trim() || null,
      doc.effectiveDate.trim() ? `Vigência: ${formatDateBR(doc.effectiveDate)}` : null,
      doc.reviewDate.trim() ? `Revisão: ${formatDateBR(doc.reviewDate)}` : null,
      doc.classification || 'Uso Interno',
    ]
      .filter((x): x is string => Boolean(x))
      .join('  •  ');
    b.drawText(popMeta, MARGIN_X + 12, ty - 8, 7.8, 'F1', slate600);
    b.y = headerBottom - 16;
  }

  // --- Introducao / Objetivo & Aplicabilidade ---
  const drawTextSection = (heading: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const lines = wrapText(clean, CONTENT_W, 9.5, 'F1');
    const blockH = 14 + lines.length * 13.5 + 8;
    b.ensureSpace(blockH);
    b.drawText(heading.toUpperCase(), MARGIN_X, b.y - 8, 8, 'F2', accent);
    b.y -= 14;
    b.drawLines(lines, MARGIN_X, b.y - 8, 13.5, 9.5, 'F1', slate800);
    b.y -= lines.length * 13.5 + 8;
  };

  drawTextSection(isManual ? 'Introdução' : 'Objetivo', doc.objective);
  drawTextSection(
    isManual ? 'Público-alvo & Quando Consultar' : 'Aplicabilidade',
    doc.applicability
  );

  // --- Pre-requisitos ---
  const prereqs = doc.prerequisites.filter((p) => p.trim());
  if (prereqs.length > 0) {
    const wrappedPrereqs = prereqs.map((item) => wrapText(item.trim(), CONTENT_W - 28, 9, 'F1'));
    const totalLines = wrappedPrereqs.reduce((acc, arr) => acc + arr.length, 0);
    const boxH = 22 + totalLines * 12.5 + prereqs.length * 3 + 6;
    b.ensureSpace(boxH);
    const boxBottom = b.y - boxH;
    b.fillRect(MARGIN_X, boxBottom, CONTENT_W, boxH, bgMuted, 4);
    b.drawText(
      (isManual ? 'Antes de Começar (Requisitos)' : 'Pré-requisitos').toUpperCase(),
      MARGIN_X + 10,
      b.y - 13,
      8,
      'F2',
      accent
    );
    let cy = b.y - 28;
    for (const lines of wrappedPrereqs) {
      b.fillRect(MARGIN_X + 11, cy + 2, 4, 4, accent, 1.5);
      b.drawLines(lines, MARGIN_X + 21, cy, 12.5, 9, 'F1', slate800);
      cy -= lines.length * 12.5 + 3;
    }
    b.y = boxBottom - 14;
  }

  // --- Capitulos / Etapas ---
  if (doc.steps.length > 0) {
    b.ensureSpace(24);
    b.drawText(
      (isManual ? 'Conteúdo do Manual' : 'Procedimento Operacional').toUpperCase(),
      MARGIN_X,
      b.y - 8,
      8.2,
      'F2',
      slate500
    );
    b.y -= 18;

    doc.steps.forEach((step, idx) => {
      const prefix = isModernManual
        ? String(idx + 1).padStart(2, '0')
        : `${idx + 1}.`;
      const titleText = `${prefix} ${step.title.trim() || `${isManual ? 'Seção' : 'Etapa'} ${idx + 1}`}`;
      const titleLines = wrapText(titleText, CONTENT_W - 60, 11, 'F2');
      const actionLines = step.action.trim()
        ? wrapText(step.action.trim(), CONTENT_W, 9.3, 'F1')
        : [];
      const substeps = step.substeps.filter((s) => s.trim());
      const wrappedSubs = substeps.map((s) => wrapText(s.trim(), CONTENT_W - 18, 9, 'F1'));
      const callouts = step.callouts.filter((c) => c.content.trim());

      const wrappedCallouts = callouts.map((c) => {
        const isEx = c.type === 'example';
        const font: PdfFontId = isEx ? 'F4' : 'F1';
        const size = isEx ? 8.5 : 8.8;
        const lines = wrapText(c.content.trim(), CONTENT_W - 20, size, font);
        return { type: c.type, font, size, lines, h: 16 + lines.length * 12 + 6 };
      });

      const blockH =
        titleLines.length * 14 +
        (actionLines.length ? actionLines.length * 13.2 + 4 : 0) +
        wrappedSubs.reduce(
          (acc, l) => acc + l.length * 12.5 + 3,
          wrappedSubs.length ? 4 : 0
        ) +
        wrappedCallouts.reduce((acc, c) => acc + c.h + 6, 0) +
        14;

      b.ensureSpace(Math.min(blockH, PAGE_H - MARGIN_TOP - MARGIN_BOTTOM));

      const roleText = (step.role ?? '').trim();
      if (roleText) {
        const rw = measureTextWidth(roleText, 7.2, 'F1') + 12;
        const rx = PAGE_W - MARGIN_X - rw;
        b.fillRect(rx, b.y - 12, rw, 12, [0.94, 0.96, 0.98], 3);
        b.drawText(roleText, rx + 6, b.y - 9, 7.2, 'F1', slate600);
      }

      for (const tl of titleLines) {
        b.drawText(tl, MARGIN_X, b.y - 10, 11, 'F2', slate950);
        b.y -= 14;
      }

      if (actionLines.length > 0) {
        b.y -= 2;
        b.drawLines(actionLines, MARGIN_X, b.y - 8, 13.2, 9.3, 'F1', slate800);
        b.y -= actionLines.length * 13.2 + 2;
      }

      if (wrappedSubs.length > 0) {
        b.y -= 3;
        for (const sl of wrappedSubs) {
          b.drawText('•', MARGIN_X + 6, b.y - 8, 9.5, 'F2', accent);
          b.drawLines(sl, MARGIN_X + 16, b.y - 8, 12.5, 9, 'F1', slate600);
          b.y -= sl.length * 12.5 + 2.5;
        }
      }

      for (const co of wrappedCallouts) {
        b.y -= 4;
        const boxBottom = b.y - co.h;
        const isWarn = co.type === 'warning';
        const isEx = co.type === 'example';
        const fill: RgbTuple = isWarn
          ? [1.0, 0.98, 0.92]
          : isEx
            ? bgMuted
            : [0.94, 0.98, 1.0];
        const bar: RgbTuple = isWarn
          ? [0.85, 0.47, 0.02]
          : isEx
            ? [0.2, 0.25, 0.33]
            : [0.01, 0.52, 0.78];
        const labelTxt = isWarn
          ? 'PONTO DE ATENÇÃO'
          : isEx
            ? 'EXEMPLO / COMANDO'
            : 'DICA OPERACIONAL';
        const txtCol: RgbTuple = isWarn
          ? [0.27, 0.1, 0.01]
          : isEx
            ? [0.06, 0.09, 0.16]
            : [0.05, 0.29, 0.43];

        b.fillRect(MARGIN_X, boxBottom, CONTENT_W, co.h, fill, 3.5);
        b.fillRect(MARGIN_X, boxBottom, 3, co.h, bar, 1.5);
        b.drawText(labelTxt, MARGIN_X + 10, b.y - 11, 7.2, 'F2', bar);
        b.drawLines(co.lines, MARGIN_X + 10, b.y - 22, 12, co.size, co.font, txtCol);
        b.y = boxBottom - 2;
      }

      if (idx < doc.steps.length - 1) {
        b.y -= 7;
        b.drawLine(MARGIN_X, b.y, PAGE_W - MARGIN_X, b.y, borderGray, 0.6);
        b.y -= 11;
      } else {
        b.y -= 10;
      }
    });
  }

  // --- Solucao de Problemas / Excecoes ---
  if (doc.exceptions.length > 0) {
    const col1W = CONTENT_W * 0.32;
    const col2W = CONTENT_W * 0.44;
    const col3W = CONTENT_W * 0.24;

    b.ensureSpace(44);
    b.drawText(
      (isManual
        ? 'Solução de Problemas & Dúvidas Frequentes'
        : 'Contingência & Tratamento de Exceções'
      ).toUpperCase(),
      MARGIN_X,
      b.y - 8,
      8.2,
      'F2',
      accent
    );
    b.y -= 15;

    b.drawText(isManual ? 'Cenário / Dúvida' : 'Falha / Cenário', MARGIN_X, b.y - 8, 8, 'F2', slate600);
    b.drawText(isManual ? 'Como Resolver' : 'Ação Imediata', MARGIN_X + col1W + 6, b.y - 8, 8, 'F2', slate600);
    b.drawText(isManual ? 'Suporte / Ajuste' : 'Escalonamento', MARGIN_X + col1W + col2W + 12, b.y - 8, 8, 'F2', slate600);
    b.y -= 12;
    b.drawLine(MARGIN_X, b.y, PAGE_W - MARGIN_X, b.y, [0.8, 0.84, 0.88], 1);
    b.y -= 6;

    doc.exceptions.forEach((exc, idx) => {
      const l1 = wrapText(exc.scenario || '—', col1W - 4, 8.6, 'F2');
      const l2 = wrapText(exc.action || '—', col2W - 4, 8.6, 'F1');
      const l3 = wrapText(exc.escalation || '—', col3W - 8, 8.6, 'F1');
      const rowLines = Math.max(l1.length, l2.length, l3.length);
      const rowH = rowLines * 12 + 8;
      b.ensureSpace(rowH);

      b.drawLines(l1, MARGIN_X, b.y - 8, 12, 8.6, 'F2', slate950);
      b.drawLines(l2, MARGIN_X + col1W + 6, b.y - 8, 12, 8.6, 'F1', slate800);
      b.drawLines(l3, MARGIN_X + col1W + col2W + 12, b.y - 8, 12, 8.6, 'F1', slate600);
      b.y -= rowH;
      if (idx < doc.exceptions.length - 1) {
        b.drawLine(MARGIN_X, b.y + 3, PAGE_W - MARGIN_X, b.y + 3, borderGray, 0.5);
      }
    });
    b.y -= 10;
  }

  // --- Consideracoes Finais / Conclusao ---
  if (doc.completionCriteria.trim()) {
    const lines = wrapText(doc.completionCriteria.trim(), CONTENT_W - 20, 9.2, 'F1');
    const boxH = 20 + lines.length * 13 + 8;
    b.ensureSpace(boxH);
    const boxBottom = b.y - boxH;
    b.fillRect(MARGIN_X, boxBottom, CONTENT_W, boxH, accentSoftBg, 4);
    b.drawText(
      (isManual ? 'Considerações Finais & Resumo' : 'Critério de Conclusão').toUpperCase(),
      MARGIN_X + 10,
      b.y - 12,
      8,
      'F2',
      accent
    );
    b.drawLines(lines, MARGIN_X + 10, b.y - 25, 13, 9.2, 'F1', slate800);
    b.y = boxBottom - 10;
  }

  // --- Assinaturas apenas no modo POP ---
  if (!isManual && (doc.author.trim() || doc.approver.trim())) {
    const sigH = 54;
    b.ensureSpace(sigH + 10);
    const sigBottom = b.y - sigH;
    b.fillRect(MARGIN_X, sigBottom, CONTENT_W, sigH, bgMuted, 4);
    b.strokeRect(MARGIN_X, sigBottom, CONTENT_W, sigH, borderGray, 0.75, 4);

    const half = CONTENT_W / 2;
    b.drawText('ELABORADO POR', MARGIN_X + 12, b.y - 14, 7.5, 'F2', slate500);
    b.drawText(doc.author.trim() || '—', MARGIN_X + 12, b.y - 27, 9, 'F2', slate950);
    b.drawLine(MARGIN_X + 12, sigBottom + 14, MARGIN_X + half - 14, sigBottom + 14, borderGray, 0.75);
    b.drawText(
      doc.effectiveDate.trim() ? `Vigência: ${formatDateBR(doc.effectiveDate)}` : 'Assinatura / Data',
      MARGIN_X + 12,
      sigBottom + 5,
      7.2,
      'F1',
      slate500
    );

    b.drawText('APROVADO POR', MARGIN_X + half + 12, b.y - 14, 7.5, 'F2', slate500);
    b.drawText(doc.approver.trim() || '—', MARGIN_X + half + 12, b.y - 27, 9, 'F2', slate950);
    b.drawLine(MARGIN_X + half + 12, sigBottom + 14, PAGE_W - MARGIN_X - 12, sigBottom + 14, borderGray, 0.75);
    b.drawText(
      doc.reviewDate.trim() ? `Próxima Revisão: ${formatDateBR(doc.reviewDate)}` : 'Assinatura / Data',
      MARGIN_X + half + 12,
      sigBottom + 5,
      7.2,
      'F1',
      slate500
    );
  }

  // --- Rodape ---
  const totalPages = b.pages.length;
  const verStr = `v${doc.version || '1.0'}`;
  const leftFoot = isManual
    ? [doc.title.trim() || 'Manual Operacional', doc.code.trim() || null, verStr]
        .filter(Boolean)
        .join(' • ')
    : `${doc.code || 'POP'} • ${verStr} • ${doc.classification || 'Uso Interno'}`;

  for (let i = 0; i < totalPages; i++) {
    const ops = b.pages[i];
    const fy = 24;
    ops.push(
      `q 0.70 w ${fmtColor(borderGray)} RG ${MARGIN_X.toFixed(2)} ${(fy + 11).toFixed(2)} m ${(PAGE_W - MARGIN_X).toFixed(2)} ${(fy + 11).toFixed(2)} l S Q`
    );
    ops.push(
      `BT /F1 7.50 Tf ${fmtColor(slate500)} rg 1 0 0 1 ${MARGIN_X.toFixed(2)} ${fy.toFixed(2)} Tm ${toPdfLiteral(leftFoot)} Tj ET`
    );
    const rightFoot = `Página ${i + 1} de ${totalPages}`;
    const rw = measureTextWidth(rightFoot, 7.5, 'F1');
    ops.push(
      `BT /F1 7.50 Tf ${fmtColor(slate500)} rg 1 0 0 1 ${(PAGE_W - MARGIN_X - rw).toFixed(2)} ${fy.toFixed(2)} Tm ${toPdfLiteral(rightFoot)} Tj ET`
    );
  }

  return b.buildBytes(doc.title.trim() || 'GenPoP');
}
