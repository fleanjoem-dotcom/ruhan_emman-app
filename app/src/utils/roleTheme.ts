/**
 * roleTheme.ts
 * ─────────────────────────────────────────────────────
 * Centralised role-based color palette for the SynThera
 * dashboard.  Import getRoleTheme() anywhere in the app
 * and use the returned tokens in Tailwind class strings.
 *
 * Role → colour mapping (all accessible on dark bg):
 *   Administrator (01)  → Purple  #a855f7
 *   Physician     (02)  → Emerald #10b981
 *   Nurse         (03)  → Rose    #fb7185
 *   Pharmacist    (04)  → Amber   #f59e0b
 *   Patient       (00)  → Sky     #38bdf8
 */

export interface RoleTheme {
  /** Role display name */
  label: string;
  /** Tailwind gradient — bg-gradient-to-br from-X to-Y */
  gradient: string;
  /** Solid accent color class — bg-X */
  solidBg: string;
  /** Translucent background — bg-X/10 */
  bgFaint: string;
  /** Border — border-X/30 */
  border: string;
  /** Text colour — text-X */
  text: string;
  /** Muted text — text-X/70 */
  textMuted: string;
  /** Glow shadow — shadow-X/30 */
  glow: string;
  /** Ring for avatars — ring-X/40 */
  ring: string;
  /** Animated blob background for the whole page */
  blob1: string;
  blob2: string;
  /** Grid overlay colour string for inline style */
  gridColor: string;
  /** Active nav button gradient */
  navActive: string;
  /** Header gradient bar */
  headerGradient: string;
  /** Pill / badge classes */
  badge: string;
  /** CSS hex for inline use */
  hex: string;
}

const themes: Record<string, RoleTheme> = {
  /** ── 00 Patient ─────────────────────────────── Sky Blue */
  '00': {
    label:          'Patient',
    gradient:       'from-sky-600 to-cyan-600',
    solidBg:        'bg-sky-500',
    bgFaint:        'bg-sky-500/10',
    border:         'border-sky-500/30',
    text:           'text-sky-300',
    textMuted:      'text-sky-300/70',
    glow:           'shadow-sky-500/30',
    ring:           'ring-sky-500/40',
    blob1:          'bg-sky-600/10',
    blob2:          'bg-cyan-600/10',
    gridColor:      'rgba(56,189,248,0.04)',
    navActive:      'from-sky-600 to-cyan-600',
    headerGradient: 'from-sky-500/10 to-cyan-500/10',
    badge:          'bg-sky-500/10 text-sky-300 border-sky-500/30',
    hex:            '#38bdf8',
  },

  /** ── 01 Administrator ──────────────────────── Purple */
  '01': {
    label:          'Administrator',
    gradient:       'from-purple-600 to-pink-600',
    solidBg:        'bg-purple-500',
    bgFaint:        'bg-purple-500/10',
    border:         'border-purple-500/30',
    text:           'text-purple-300',
    textMuted:      'text-purple-300/70',
    glow:           'shadow-purple-500/30',
    ring:           'ring-purple-500/40',
    blob1:          'bg-purple-600/10',
    blob2:          'bg-pink-600/10',
    gridColor:      'rgba(139,92,246,0.04)',
    navActive:      'from-purple-600 to-pink-600',
    headerGradient: 'from-purple-500/10 to-pink-500/10',
    badge:          'bg-purple-500/10 text-purple-300 border-purple-500/30',
    hex:            '#a855f7',
  },

  /** ── 02 Physician ──────────────────────────── Emerald Green */
  '02': {
    label:          'Physician',
    gradient:       'from-emerald-600 to-teal-600',
    solidBg:        'bg-emerald-500',
    bgFaint:        'bg-emerald-500/10',
    border:         'border-emerald-500/30',
    text:           'text-emerald-300',
    textMuted:      'text-emerald-300/70',
    glow:           'shadow-emerald-500/30',
    ring:           'ring-emerald-500/40',
    blob1:          'bg-emerald-600/10',
    blob2:          'bg-teal-600/10',
    gridColor:      'rgba(16,185,129,0.04)',
    navActive:      'from-emerald-600 to-teal-600',
    headerGradient: 'from-emerald-500/10 to-teal-500/10',
    badge:          'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    hex:            '#10b981',
  },

  /** ── 03 Nurse ───────────────────────────────── Rose Pink */
  '03': {
    label:          'Nurse',
    gradient:       'from-rose-500 to-pink-600',
    solidBg:        'bg-rose-500',
    bgFaint:        'bg-rose-500/10',
    border:         'border-rose-500/30',
    text:           'text-rose-300',
    textMuted:      'text-rose-300/70',
    glow:           'shadow-rose-500/30',
    ring:           'ring-rose-500/40',
    blob1:          'bg-rose-600/10',
    blob2:          'bg-pink-600/10',
    gridColor:      'rgba(251,113,133,0.04)',
    navActive:      'from-rose-500 to-pink-600',
    headerGradient: 'from-rose-500/10 to-pink-500/10',
    badge:          'bg-rose-500/10 text-rose-300 border-rose-500/30',
    hex:            '#fb7185',
  },

  /** ── 04 Pharmacist ─────────────────────────── Amber Orange */
  '04': {
    label:          'Pharmacist',
    gradient:       'from-amber-500 to-orange-600',
    solidBg:        'bg-amber-500',
    bgFaint:        'bg-amber-500/10',
    border:         'border-amber-500/30',
    text:           'text-amber-300',
    textMuted:      'text-amber-300/70',
    glow:           'shadow-amber-500/30',
    ring:           'ring-amber-500/40',
    blob1:          'bg-amber-600/10',
    blob2:          'bg-orange-600/10',
    gridColor:      'rgba(245,158,11,0.04)',
    navActive:      'from-amber-500 to-orange-600',
    headerGradient: 'from-amber-500/10 to-orange-500/10',
    badge:          'bg-amber-500/10 text-amber-300 border-amber-500/30',
    hex:            '#f59e0b',
  },
};

/** Fallback (unknown role) */
const DEFAULT_THEME = themes['01'];

/**
 * Returns the complete RoleTheme for a given roleCode.
 * @param roleCode - '00' Patient | '01' Admin | '02' Physician | '03' Nurse | '04' Pharmacist
 */
export function getRoleTheme(roleCode?: string): RoleTheme {
  return themes[roleCode ?? ''] ?? DEFAULT_THEME;
}

export { themes };
