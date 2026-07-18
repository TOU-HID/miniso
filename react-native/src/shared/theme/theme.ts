// Central design-token system. Every screen/component pulls colors, spacing, radii, and
// glass-surface styling from here — change the look of the whole app by editing this file.

export const colors = {
  // Backdrop — a near-flat, warm off-white with the faintest gradient for depth. Simple,
  // not a vibrant "canvas" — the glass surfaces carry the personality, not the background.
  bgTop: '#FAF9F6',
  bgMid: '#F6F4F1',
  bgBottom: '#F0EEF6',

  // Text — dark, since the background is now light.
  textPrimary: '#1E1B29',
  textSecondary: 'rgba(30,27,41,0.62)',
  textMuted: 'rgba(30,27,41,0.42)',
  // Dark, not white — the accent below is a bright yellow, which needs dark text/icons on
  // top of it to stay legible (white-on-yellow fails contrast).
  textOnAccent: '#1E1B29',

  // Accent — used consistently for every button in the app (primary fill, secondary/glass
  // button labels, FAB).
  accent: '#FFC000',
  accentSoft: 'rgba(255,192,0,0.16)',

  like: '#F43F5E',
  danger: '#EF4444',
  dangerSoft: 'rgba(239,68,68,0.12)',
  success: '#10B981',

  // Solid (non-glass) card surface — used where dense text content needs maximum
  // readability rather than a frosted effect, e.g. post cards in the feed.
  surface: '#FFFFFF',

  glassBg: 'rgba(255,255,255,0.55)',
  glassBgStrong: 'rgba(255,255,255,0.72)',
  glassBorder: 'rgba(17,17,17,0.06)',
  glassBorderStrong: 'rgba(17,17,17,0.09)',
  // A soft, thin hairline — visibly darker than the white card fill (a literal white
  // border has ~zero contrast against a white card on a near-white backdrop and is
  // effectively invisible), but lighter/subtler than glassBorderStrong.
  borderLight: 'rgba(17,17,17,0.12)',

  divider: 'rgba(17,17,17,0.08)',
} as const;

export const gradient = {
  colors: [colors.bgTop, colors.bgMid, colors.bgBottom] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

export const glass = {
  // Content cards — enough opacity to keep text legible, subtle border, soft shadow does
  // most of the "floating" work since color contrast against the off-white bg is minimal.
  card: {
    background: colors.glassBg,
    border: colors.glassBorder,
    borderWidth: 1,
    intensity: 45,
    tint: 'light' as const,
  },
  // Drawer/overlay panels — heavier blur so whatever sits behind it (e.g. the top bar
  // title) reads as genuinely obscured, not just tinted-but-still-sharp.
  drawer: {
    background: colors.glassBgStrong,
    border: colors.glassBorderStrong,
    borderWidth: 1,
    intensity: 90,
    tint: 'light' as const,
  },
  input: {
    background: colors.glassBgStrong,
    border: colors.glassBorder,
    borderWidth: 1,
    intensity: 30,
    tint: 'light' as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const layout = {
  // Caps how wide auth-style forms grow on large screens (tablets) — beyond this the
  // form is centered with breathing room either side rather than stretching edge-to-edge.
  formMaxWidth: 480,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 20, fontWeight: '700' as const },
  subtitle: { fontSize: 14, fontWeight: '500' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  button: { fontSize: 16, fontWeight: '700' as const },
};

// Shadows are deliberately subtle — heavy dark shadows read as muddy on a light backdrop,
// so opacity/radius here are tuned down compared to what you'd use on a dark canvas.
export const shadow = {
  soft: {
    shadowColor: '#2B2438',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  floating: {
    shadowColor: '#2B2438',
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
};

export const theme = {
  colors,
  gradient,
  glass,
  spacing,
  radius,
  typography,
  shadow,
  layout,
};
export type Theme = typeof theme;
