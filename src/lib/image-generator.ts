import fs from 'fs';
import path from 'path';
import satori from 'satori';
import sharp from 'sharp';
import { BRAND, IMAGE_DIMENSIONS } from './constants';
import { supabaseAdmin } from './supabase';
import type { Pillar } from '@/types';

const { width, height } = IMAGE_DIMENSIONS;

// Load fonts once and cache
let _fontRegular: Buffer | null = null;
let _fontBold: Buffer | null = null;

function getFonts() {
  if (!_fontRegular) {
    _fontRegular = fs.readFileSync(
      path.join(process.cwd(), 'public/fonts/CormorantGaramond-Regular.ttf')
    );
  }
  if (!_fontBold) {
    _fontBold = fs.readFileSync(
      path.join(process.cwd(), 'public/fonts/CormorantGaramond-Bold.ttf')
    );
  }
  return [
    { name: 'Cormorant Garamond', data: _fontRegular, weight: 400 as const, style: 'normal' as const },
    { name: 'Cormorant Garamond', data: _fontBold, weight: 700 as const, style: 'normal' as const },
  ];
}

const FONT_FAMILY = 'Cormorant Garamond';

// Satori markup type
type SatoriNode = {
  type: string;
  props: {
    style?: Record<string, unknown>;
    children?: string | SatoriNode | (string | SatoriNode)[];
  };
};

function promptTemplate(text: string): SatoriNode {
  return {
    type: 'div',
    props: {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: BRAND.colors.background,
        padding: '80px',
        fontFamily: FONT_FAMILY,
      },
      children: [
        {
          type: 'div',
          props: {
            style: { color: BRAND.colors.goldLight, fontSize: 72, opacity: 0.4, marginBottom: 20 },
            children: '\u201C',
          },
        },
        {
          type: 'div',
          props: {
            style: {
              color: BRAND.colors.gold,
              fontSize: 42,
              textAlign: 'center',
              lineHeight: 1.5,
            },
            children: text,
          },
        },
        {
          type: 'div',
          props: {
            style: { color: BRAND.colors.goldLight, fontSize: 72, opacity: 0.4, marginTop: 20 },
            children: '\u201D',
          },
        },
        {
          type: 'div',
          props: {
            style: {
              color: BRAND.colors.gray,
              fontSize: 20,
              position: 'absolute',
              bottom: 60,
              letterSpacing: 4,
            },
            children: BRAND.name.toUpperCase(),
          },
        },
      ],
    },
  };
}

function scienceTemplate(title: string, body: string): SatoriNode {
  return {
    type: 'div',
    props: {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: BRAND.colors.background,
        padding: '80px',
        fontFamily: FONT_FAMILY,
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              color: BRAND.colors.gold,
              fontSize: 48,
              opacity: 0.6,
              marginBottom: 40,
            },
            children: '\u25C6',
          },
        },
        {
          type: 'div',
          props: {
            style: {
              color: BRAND.colors.gold,
              fontSize: 44,
              fontWeight: 700,
              textAlign: 'center',
              lineHeight: 1.4,
              marginBottom: 40,
              letterSpacing: 1,
            },
            children: title,
          },
        },
        {
          type: 'div',
          props: {
            style: {
              color: BRAND.colors.white,
              fontSize: 30,
              textAlign: 'center',
              lineHeight: 1.6,
            },
            children: body,
          },
        },
        {
          type: 'div',
          props: {
            style: {
              color: BRAND.colors.gray,
              fontSize: 20,
              position: 'absolute',
              bottom: 60,
              letterSpacing: 4,
            },
            children: BRAND.name.toUpperCase(),
          },
        },
      ],
    },
  };
}

function beforeAfterTemplate(beforeText: string, afterText: string): SatoriNode {
  return {
    type: 'div',
    props: {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: BRAND.colors.background,
        fontFamily: FONT_FAMILY,
      },
      children: [
        // Before section (top half)
        {
          type: 'div',
          props: {
            style: {
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '60px 80px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    color: BRAND.colors.gray,
                    fontSize: 16,
                    letterSpacing: 6,
                    marginBottom: 30,
                  },
                  children: 'ANTES',
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    color: BRAND.colors.gray,
                    fontSize: 32,
                    textAlign: 'center',
                    lineHeight: 1.5,
                  },
                  children: beforeText,
                },
              },
            ],
          },
        },
        // Divider
        {
          type: 'div',
          props: {
            style: {
              width: '60%',
              height: 1,
              backgroundColor: BRAND.colors.gold,
              opacity: 0.4,
              alignSelf: 'center',
            },
          },
        },
        // After section (bottom half)
        {
          type: 'div',
          props: {
            style: {
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '60px 80px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    color: BRAND.colors.gold,
                    fontSize: 16,
                    letterSpacing: 6,
                    marginBottom: 30,
                  },
                  children: 'DESPUES',
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    color: BRAND.colors.gold,
                    fontSize: 32,
                    textAlign: 'center',
                    lineHeight: 1.5,
                  },
                  children: afterText,
                },
              },
            ],
          },
        },
        // Brand
        {
          type: 'div',
          props: {
            style: {
              color: BRAND.colors.gray,
              fontSize: 20,
              position: 'absolute',
              bottom: 60,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              letterSpacing: 4,
            },
            children: BRAND.name.toUpperCase(),
          },
        },
      ],
    },
  };
}

export async function generateImage(
  pillar: Pillar,
  content: { prompt_text?: string; title?: string; body?: string; before?: string; after?: string }
): Promise<string> {
  let markup: SatoriNode;

  switch (pillar) {
    case 'prompt_del_dia':
      markup = promptTemplate(
        content.prompt_text || 'Mi vida se expande cada día. Esta es mi vida.'
      );
      break;
    case 'ciencia':
      markup = scienceTemplate(
        content.title || 'Neuroplasticidad',
        content.body || 'Tu cerebro crea nuevas conexiones neuronales cada vez que repites una afirmación con emoción.'
      );
      break;
    case 'before_after':
      markup = beforeAfterTemplate(
        content.before || 'Reacciono automáticamente a mis pensamientos sin cuestionarlos.',
        content.after || 'Elijo conscientemente los pensamientos que programan mi día. Esta es mi vida.'
      );
      break;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const svg = await satori(markup as any, {
    width,
    height,
    fonts: getFonts(),
  });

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
