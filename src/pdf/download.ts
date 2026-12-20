import regularFontUrl from './fonts/NotoSans-Regular.ttf?url';
import boldFontUrl from './fonts/NotoSans-Bold.ttf?url';
import { supportedGlyphRanges } from './glyphRanges';
import { buildR1PdfDefinition, pdfRecordFields } from './report';
import type { VaultV1 } from '../vault/model';

const supportedGlyphs = new Set<number>();
for (const [first, last] of supportedGlyphRanges) {
  for (let point = first; point <= last; point++) supportedGlyphs.add(point);
}

function checkGlyphs(vault: VaultV1): void {
  for (const [section, records, fields] of [
    [pdfRecordFields[0].section, vault.bankAccounts, pdfRecordFields[0].fields],
    [pdfRecordFields[1].section, vault.loans, pdfRecordFields[1].fields],
  ] as const) {
    for (const record of records) for (const [label, key] of fields) {
      const value = (record as unknown as Record<string, unknown>)[key];
      if (value === undefined) continue;
      for (const character of String(value)) {
        const point = character.codePointAt(0)!;
        if (point === 10 || point === 13 || point === 9) continue;
        if (!supportedGlyphs.has(point)) {
          throw new Error(`${section} → ${label}: U+${point.toString(16).toUpperCase().padStart(4, '0')} cannot be rendered in the PDF. Edit this field or keep the unchanged JSON vault.`);
        }
      }
    }
  }
}

async function fontAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('PDF font could not be loaded. Try downloading again while the app is available.');
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let index = 0; index < bytes.length; index += 32768) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 32768));
  }
  return btoa(binary);
}

let fontsReady: Promise<void> | undefined;
function ensureFonts(): Promise<void> {
  if (!fontsReady) {
    fontsReady = Promise.all([import('pdfmake/build/pdfmake'), fontAsBase64(regularFontUrl), fontAsBase64(boldFontUrl)]).then(([module, normal, bold]) => {
      const pdfMake = module.default;
      pdfMake.addVirtualFileSystem({ 'NotoSans-Regular.ttf': normal, 'NotoSans-Bold.ttf': bold });
      pdfMake.addFonts({ NotoSans: {
        normal: 'NotoSans-Regular.ttf', bold: 'NotoSans-Bold.ttf',
        italics: 'NotoSans-Regular.ttf', bolditalics: 'NotoSans-Bold.ttf',
      } });
    }).catch((error: unknown) => { fontsReady = undefined; throw error; });
  }
  return fontsReady;
}

export async function downloadR1Pdf(vault: VaultV1, generatedAt: string): Promise<void> {
  checkGlyphs(vault);
  await ensureFonts();
  const pdfMake = (await import('pdfmake/build/pdfmake')).default;
  const timestamp = generatedAt.replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const filename = `family-vault-report-${timestamp}.pdf`;
  await pdfMake.createPdf(buildR1PdfDefinition(vault, generatedAt)).download(filename);
}
