// ============================================
// MUSA — Brand & Content Configuration
// Change these values to adapt MUSA to another project
// ============================================

export const BRAND = {
  name: 'Prompt You',
  handle: '@promptyou.app',
  tagline: 'La primera app que genera afirmaciones personalizadas con IA para ti, cada día.',
  colors: {
    background: '#0d0d0d',
    gold: '#c9a96e',
    goldLight: '#e2d1a8',
    white: '#f0f0f0',
    gray: '#888888',
  },
  font: 'Cormorant Garamond',
} as const;

export const PILLARS = {
  prompt_del_dia: {
    label: 'Prompt del día',
    weight: 0.6,
    description: 'Un prompt de ejemplo poderoso con caption que invite a reflexionar',
  },
  ciencia: {
    label: 'Ciencia detrás',
    weight: 0.25,
    description: 'Dato educativo sobre priming, neurociencia, ondas alfa, neuroplasticidad',
  },
  before_after: {
    label: 'Before/After',
    weight: 0.15,
    description: 'Transformación, contraste entre vida sin priming vs con priming',
  },
} as const;

export const DIMENSIONS = [
  'financiera',
  'física',
  'relacional',
  'profesional',
  'espiritual',
  'temporal',
] as const;

export const HASHTAGS = {
  alto: ['#afirmaciones', '#subconsciente', '#mindset', '#manifestacion', '#desarrollopersonal'],
  medio: ['#priming', '#visualization', '#neurociencia', '#morningroutine'],
  nicho: ['#joedispenza', '#tonyrobbins', '#silvamethod', '#quantumjumping'],
  branded: ['#promptyou', '#reprogramatusubconsciente'],
} as const;

export const IMAGE_DIMENSIONS = {
  width: 1080,
  height: 1350,
} as const;

export const POSTING_CONFIG = {
  defaultHour: 7, // 7 AM CST
  utcOffset: -6,  // CST = UTC-6
  maxPostsPerDay: 1,
} as const;
