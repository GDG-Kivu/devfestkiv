export type ParticipantRole = 'attendee' | 'speaker' | 'organizer' | 'Facilitator';
export type DpTemplate = 'classic' | 'bold';
export type DpColorway = 'offwhite' | 'yellow' | 'blue' | 'green' | 'red' | 'obsidian';
export type DpTextureMode = 'woven' | 'subtle' | 'clean';
export type ProfileFrameStyle = 'classic' | 'kivu' | 'minimalist';

export interface RoleMeta {
  label: string;
  codeTag: string;
  icon: string;
  color: string;
  halftone: string;
  pastel: string;
  textColor: string;
  adminOnly: boolean;
}

/**
 * Aligned with Official Google DevFest 2026 Presentation Template (Slide 03 & Slide 49):
 * - Core 500: Blue #4285F4, Green #34A853, Yellow #FBBC04, Red #EA4335
 * - Halftones: Blue #57CAFF, Green #5CDB6D, Yellow #FFD427, Red #FF7DAF
 * - Pastels: Blue #C3ECF6, Green #CCF6C5, Yellow #FFE7A5, Red #F8D8D8
 */
export const ROLE_META: Record<ParticipantRole, RoleMeta> = {
  attendee: {
    label: 'Participant',
    codeTag: '<attendee />',
    icon: '✦',
    color: '#FBBC04',
    halftone: '#FFD427',
    pastel: '#FFE7A5',
    textColor: '#1E1E1E',
    adminOnly: false,
  },
  speaker: {
    label: 'Speaker',
    codeTag: '<speaker />',
    icon: '◈',
    color: '#4285F4',
    halftone: '#57CAFF',
    pastel: '#C3ECF6',
    textColor: '#FFFFFF',
    adminOnly: false,
  },
  organizer: {
    label: 'Organisateur',
    codeTag: '{organizer}',
    icon: '❖',
    color: '#EA4335',
    halftone: '#FF7DAF',
    pastel: '#F8D8D8',
    textColor: '#FFFFFF',
    adminOnly: false,
  },
  Facilitator: {
    label: 'Facilitateur',
    codeTag: '//facilitator',
    icon: '✳',
    color: '#34A853',
    halftone: '#5CDB6D',
    pastel: '#CCF6C5',
    textColor: '#FFFFFF',
    adminOnly: false,
  },
};

export const ROLE_LIST = Object.keys(ROLE_META) as ParticipantRole[];

export interface RoleTheme {
  main: string;
  halftone: string;
  pastel: string;
  pill: string;
  pillText: string;
  pillLabel: string;
  statementFr: string;
}

export const ROLE_THEME: Record<ParticipantRole, RoleTheme> = {
  attendee: {
    main: '#FBBC04',
    halftone: '#FFD427',
    pastel: '#FFE7A5',
    pill: '#1E1E1E',
    pillText: '#FFFFFF',
    pillLabel: 'PARTICIPANT',
    statementFr: 'JE SERAI AU DEVFEST KIVU',
  },
  speaker: {
    main: '#4285F4',
    halftone: '#57CAFF',
    pastel: '#C3ECF6',
    pill: '#4285F4',
    pillText: '#FFFFFF',
    pillLabel: 'SPEAKER',
    statementFr: 'INTERVENANT OFFICIEL',
  },
  organizer: {
    main: '#EA4335',
    halftone: '#FF7DAF',
    pastel: '#F8D8D8',
    pill: '#EA4335',
    pillText: '#FFFFFF',
    pillLabel: 'ORGANIZER',
    statementFr: 'ÉQUIPE GDG KIVU',
  },
  Facilitator: {
    main: '#34A853',
    halftone: '#5CDB6D',
    pastel: '#CCF6C5',
    pill: '#34A853',
    pillText: '#FFFFFF',
    pillLabel: 'FACILITATOR',
    statementFr: 'VOLUNTEER & FACILITATOR',
  },
};

export interface ColorwayPalette {
  id: DpColorway;
  label: string;
  subtitle: string;
  swatch: string;
  swatchRing: string;
  surface: string;
  card: string;
  cardAlt: string;
  ink: string;
  muted: string;
  stroke: string;
  accent: string;
  halftone: string;
  pastel: string;
  friezePrimary: string;
  friezeSecondary: string;
  isDark: boolean;
}

export const COLORWAY_LIST: DpColorway[] = [
  'offwhite',
  'yellow',
  'blue',
  'green',
  'red',
  'obsidian',
];

export const COLORWAY_PALETTE: Record<DpColorway, ColorwayPalette> = {
  offwhite: {
    id: 'offwhite',
    label: 'Ivoire 2026',
    subtitle: 'Deck Officiel Google',
    swatch: '#F0F0F0',
    swatchRing: '#1E1E1E',
    surface: '#F0F0F0',
    card: '#FFFFFF',
    cardAlt: '#FFE7A5',
    ink: '#1E1E1E',
    muted: '#4E5965',
    stroke: '#1E1E1E',
    accent: '#FBBC04',
    halftone: '#FFD427',
    pastel: '#FFE7A5',
    friezePrimary: '#FBBC04',
    friezeSecondary: '#4285F4',
    isDark: false,
  },
  yellow: {
    id: 'yellow',
    label: 'Or du Kivu',
    subtitle: 'Pastel Yellow #FFE7A5',
    swatch: '#FBBC04',
    swatchRing: '#D99500',
    surface: '#FFE7A5',
    card: '#FFFFFF',
    cardAlt: '#FFF7DF',
    ink: '#1E1E1E',
    muted: '#4A3F22',
    stroke: '#1E1E1E',
    accent: '#FBBC04',
    halftone: '#FFD427',
    pastel: '#FFE7A5',
    friezePrimary: '#1E1E1E',
    friezeSecondary: '#EA4335',
    isDark: false,
  },
  blue: {
    id: 'blue',
    label: 'Lac Kivu',
    subtitle: 'Pastel Blue #C3ECF6',
    swatch: '#4285F4',
    swatchRing: '#1A73E8',
    surface: '#C3ECF6',
    card: '#FFFFFF',
    cardAlt: '#E7F7FB',
    ink: '#1E1E1E',
    muted: '#294858',
    stroke: '#1E1E1E',
    accent: '#4285F4',
    halftone: '#57CAFF',
    pastel: '#C3ECF6',
    friezePrimary: '#4285F4',
    friezeSecondary: '#FBBC04',
    isDark: false,
  },
  green: {
    id: 'green',
    label: 'Kahuzi Vert',
    subtitle: 'Pastel Green #CCF6C5',
    swatch: '#34A853',
    swatchRing: '#1E8E3E',
    surface: '#CCF6C5',
    card: '#FFFFFF',
    cardAlt: '#EAFBE7',
    ink: '#1E1E1E',
    muted: '#23492D',
    stroke: '#1E1E1E',
    accent: '#34A853',
    halftone: '#5CDB6D',
    pastel: '#CCF6C5',
    friezePrimary: '#34A853',
    friezeSecondary: '#FBBC04',
    isDark: false,
  },
  red: {
    id: 'red',
    label: 'Nyiragongo',
    subtitle: 'Pastel Red #F8D8D8',
    swatch: '#EA4335',
    swatchRing: '#C5221F',
    surface: '#F8D8D8',
    card: '#FFFFFF',
    cardAlt: '#FDF0F0',
    ink: '#1E1E1E',
    muted: '#572C2C',
    stroke: '#1E1E1E',
    accent: '#EA4335',
    halftone: '#FF7DAF',
    pastel: '#F8D8D8',
    friezePrimary: '#EA4335',
    friezeSecondary: '#FBBC04',
    isDark: false,
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidienne Kivu',
    subtitle: 'Édition T-Shirt Noir',
    swatch: '#1E1E1E',
    swatchRing: '#FBBC04',
    surface: '#141414',
    card: '#1E1E1E',
    cardAlt: '#262218',
    ink: '#F5F5F5',
    muted: '#B5BAC1',
    stroke: '#FBBC04',
    accent: '#FBBC04',
    halftone: '#FFD427',
    pastel: '#2C2410',
    friezePrimary: '#FBBC04',
    friezeSecondary: '#57CAFF',
    isDark: true,
  },
};

export function resolveColorway(raw?: string | null): DpColorway {
  if (!raw) return 'offwhite';
  if (raw === 'default' || raw === 'white') return 'offwhite';
  if (
    raw === 'offwhite' ||
    raw === 'yellow' ||
    raw === 'blue' ||
    raw === 'green' ||
    raw === 'red' ||
    raw === 'obsidian'
  ) {
    return raw;
  }
  return 'offwhite';
}

/**
 * Computes WCAG-safe foreground ink ('#1E1E1E' or '#FFFFFF') for any hex background.
 * Guarantees crisp readability across Yellow, Blue, Green, Red, Obsidian and custom CMS colors.
 */
export function getContrastTextColor(hexColor: string): '#1E1E1E' | '#FFFFFF' {
  const cleaned = hexColor.trim().replace(/^#/, '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return '#1E1E1E';
  }
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? '#1E1E1E' : '#FFFFFF';
}
