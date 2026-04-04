import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { BRAND, IMAGE_DIMENSIONS } from './constants';
import { supabaseAdmin } from './supabase';
import type { Pillar } from '@/types';

const { width, height } = IMAGE_DIMENSIONS;

// Load and cache fonts as base64 for SVG embedding
let _fontRegularBase64: string | null = null;
let _fontBoldBase64: string | null = null;

function getFontBase64(weight: 'regular' | 'bold'): string {
  if (weight === 'regular') {
    if (!_fontRegularBase64) {
      const fontPath = path.join(process.cwd(), 'public/fonts/CormorantGaramond-Regular.ttf');
      _fontRegularBase64 = fs.readFileSync(fontPath).toString('base64');
    }
    return _fontRegularBase64;
  }
  if (!_fontBoldBase64) {
    const fontPath = path.join(process.cwd(), 'public/fonts/CormorantGaramond-Bold.ttf');
    _fontBoldBase64 = fs.readFileSync(fontPath).toString('base64');
  }
  return _fontBoldBase64;
}

function fontDefs(): string {
  return `<defs>
    <style>
      @font-face {
        font-family: 'Cormorant Garamond';
        font-weight: 400;
        src: url('data:font/truetype;base64,${getFontBase64('regular')}');
      }
      @font-face {
        font-family: 'Cormorant Garamond';
        font-weight: 700;
        src: url('data:font/truetype;base64,${getFontBase64('bold')}');
      }
    </style>
  </defs>`;
}

const FONT = "'Cormorant Garamond', serif";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxCharsPerLine) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = current ? current + ' ' + word : word;
    }
  }
  if (current) lines.push(current.trim());
  return lines;
}

function generatePromptDelDiaSvg(promptText: string): string {
  const lines = wrapText(promptText, 30);
  const lineHeight = 52;
  const totalHeight = lines.length * lineHeight;
  const startY = (height - totalHeight) / 2;

  const textLines = lines
    .map((line, i) => {
      const y = startY + i * lineHeight;
      return `<text x="${width / 2}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="40" fill="${BRAND.colors.gold}" letter-spacing="1">${escapeXml(line)}</text>`;
    })
    .join('\n    ');

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  ${fontDefs()}
  <rect width="${width}" height="${height}" fill="${BRAND.colors.background}"/>

  <!-- Decorative quotes -->
  <text x="${width / 2}" y="${startY - 60}" text-anchor="middle" font-family="${FONT}" font-size="80" fill="${BRAND.colors.goldLight}" opacity="0.4">\u201C</text>

  ${textLines}

  <text x="${width / 2}" y="${startY + totalHeight + 50}" text-anchor="middle" font-family="${FONT}" font-size="80" fill="${BRAND.colors.goldLight}" opacity="0.4">\u201D</text>

  <!-- Brand -->
  <text x="${width / 2}" y="${height - 60}" text-anchor="middle" font-family="${FONT}" font-size="20" fill="${BRAND.colors.gray}" letter-spacing="3">${BRAND.name.toUpperCase()}</text>
</svg>`;
}

function generateCienciaSvg(title: string, body: string): string {
  const titleLines = wrapText(title, 25);
  const bodyLines = wrapText(body, 35);
  const titleLineHeight = 50;
  const bodyLineHeight = 38;

  const titleStartY = 280;
  const bodyStartY = titleStartY + titleLines.length * titleLineHeight + 60;

  const titleSvg = titleLines
    .map((line, i) => `<text x="${width / 2}" y="${titleStartY + i * titleLineHeight}" text-anchor="middle" font-family="${FONT}" font-size="42" font-weight="bold" fill="${BRAND.colors.gold}" letter-spacing="1">${escapeXml(line)}</text>`)
    .join('\n    ');

  const bodySvg = bodyLines
    .map((line, i) => `<text x="${width / 2}" y="${bodyStartY + i * bodyLineHeight}" text-anchor="middle" font-family="${FONT}" font-size="30" fill="${BRAND.colors.white}">${escapeXml(line)}</text>`)
    .join('\n    ');

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  ${fontDefs()}
  <rect width="${width}" height="${height}" fill="${BRAND.colors.background}"/>

  <!-- Icon -->
  <text x="${width / 2}" y="180" text-anchor="middle" font-family="${FONT}" font-size="60" fill="${BRAND.colors.gold}" opacity="0.6">&#x25C6;</text>

  ${titleSvg}
  ${bodySvg}

  <!-- Brand -->
  <text x="${width / 2}" y="${height - 60}" text-anchor="middle" font-family="${FONT}" font-size="20" fill="${BRAND.colors.gray}" letter-spacing="3">${BRAND.name.toUpperCase()}</text>
</svg>`;
}

function generateBeforeAfterSvg(beforeText: string, afterText: string): string {
  const halfHeight = height / 2;
  const beforeLines = wrapText(beforeText, 30);
  const afterLines = wrapText(afterText, 30);
  const lineHeight = 40;

  const beforeStartY = (halfHeight - beforeLines.length * lineHeight) / 2 + lineHeight;
  const afterStartY = halfHeight + (halfHeight - afterLines.length * lineHeight) / 2 + lineHeight;

  const beforeSvg = beforeLines
    .map((line, i) => `<text x="${width / 2}" y="${beforeStartY + i * lineHeight}" text-anchor="middle" font-family="${FONT}" font-size="32" fill="${BRAND.colors.gray}">${escapeXml(line)}</text>`)
    .join('\n    ');

  const afterSvg = afterLines
    .map((line, i) => `<text x="${width / 2}" y="${afterStartY + i * lineHeight}" text-anchor="middle" font-family="${FONT}" font-size="32" fill="${BRAND.colors.gold}">${escapeXml(line)}</text>`)
    .join('\n    ');

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  ${fontDefs()}
  <rect width="${width}" height="${height}" fill="${BRAND.colors.background}"/>

  <!-- Before section -->
  <text x="${width / 2}" y="80" text-anchor="middle" font-family="${FONT}" font-size="18" fill="${BRAND.colors.gray}" letter-spacing="4">ANTES</text>
  ${beforeSvg}

  <!-- Divider -->
  <line x1="200" y1="${halfHeight}" x2="${width - 200}" y2="${halfHeight}" stroke="${BRAND.colors.gold}" stroke-width="1" opacity="0.4"/>

  <!-- After section -->
  <text x="${width / 2}" y="${halfHeight + 50}" text-anchor="middle" font-family="${FONT}" font-size="18" fill="${BRAND.colors.gold}" letter-spacing="4">DESPUES</text>
  ${afterSvg}

  <!-- Brand -->
  <text x="${width / 2}" y="${height - 60}" text-anchor="middle" font-family="${FONT}" font-size="20" fill="${BRAND.colors.gray}" letter-spacing="3">${BRAND.name.toUpperCase()}</text>
</svg>`;
}

export async function generateImage(
  pillar: Pillar,
  content: { prompt_text?: string; title?: string; body?: string; before?: string; after?: string }
): Promise<string> {
  let svg: string;

  switch (pillar) {
    case 'prompt_del_dia':
      svg = generatePromptDelDiaSvg(content.prompt_text || 'Mi vida se expande cada dia. Esta es mi vida.');
      break;
    case 'ciencia':
      svg = generateCienciaSvg(
        content.title || 'Neuroplasticidad',
        content.body || 'Tu cerebro crea nuevas conexiones neuronales cada vez que repites una afirmacion con emocion.'
      );
      break;
    case 'before_after':
      svg = generateBeforeAfterSvg(
        content.before || 'Reacciono automaticamente a mis pensamientos sin cuestionarlos.',
        content.after || 'Elijo conscientemente los pensamientos que programan mi dia. Esta es mi vida.'
      );
      break;
  }

  const imageBuffer = await sharp(Buffer.from(svg)).png().toBuffer();

  const fileName = `musa_${pillar}_${Date.now()}.png`;
  const { error } = await supabaseAdmin.storage
    .from('agent-images')
    .upload(fileName, imageBuffer, {
      contentType: 'image/png',
      upsert: false,
    });

  if (error) {
    console.error('[MUSA] Error uploading image:', error.message);
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  const { data: urlData } = supabaseAdmin.storage
    .from('agent-images')
    .getPublicUrl(fileName);

  return urlData.publicUrl;
}
