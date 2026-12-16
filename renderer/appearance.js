
import { t } from './i18n.js';

export const THEME_MODES = ['light', 'dark', 'auto'];

export const ACCENT_IDS = [
  'mint',
  'cyan',
  'teal',
  'blue',
  'indigo',
  'violet',
  'purple',
  'pink',
  'rose',
  'red',
  'orange',
  'amber',
  'lime',
  'green',
  'slate',
  'gold',
];

export const ANIMATED_BACKGROUNDS = ['none', 'beacon', 'depths', 'signal', 'ember', 'rift'];

export const STATIC_ART_BACKGROUNDS = ['none', 'skyline', 'bloom', 'horizon', 'void', 'dusk'];

export const ALL_BACKGROUNDS = [...ANIMATED_BACKGROUNDS, ...STATIC_ART_BACKGROUNDS.filter((id) => id !== 'none')];

const LEGACY_THEME_MAP = {
  'light-paper': { mode: 'light', accent: 'teal' },
  'light-fog': { mode: 'light', accent: 'blue' },
  'light-sand': { mode: 'light', accent: 'amber' },
  'light-glacier': { mode: 'light', accent: 'cyan' },
  'light-meadow': { mode: 'light', accent: 'green' },
  'light-circuit': { mode: 'light', accent: 'lime' },
  'light-rose': { mode: 'light', accent: 'rose' },
  'dark-signal': { mode: 'dark', accent: 'mint' },
  'dark-void': { mode: 'dark', accent: 'slate' },
  'dark-violet': { mode: 'dark', accent: 'violet' },
  'dark-forest': { mode: 'dark', accent: 'green' },
  'dark-ember': { mode: 'dark', accent: 'orange' },
  'dark-midnight': { mode: 'dark', accent: 'indigo' },
  'dark-cyan': { mode: 'dark', accent: 'cyan' },
  'dark-crimson': { mode: 'dark', accent: 'red' },
};

const LEGACY_BG_MAP = {
  none: 'none',
  waves: 'beacon',
  aurora: 'bloom',
  nebula: 'void',
  drift: 'dusk',
  pulse: 'signal',
  tide: 'depths',
  rain: 'rift',
  hyperwave: 'beacon',
  plasma: 'ember',
  vortex: 'rift',
  synth: 'signal',
  cosmos: 'void',
  grid: 'skyline',
  circuit: 'signal',
  static: 'ember',
  glitch: 'rift',
  pixelstorm: 'skyline',
  shards: 'depths',
  scanlines: 'horizon',
  city: 'skyline',
};

const DEFAULT_MODE = 'dark';
const DEFAULT_ACCENT = 'mint';
const DEFAULT_BG = 'none';

export function normalizeThemeMode(mode, legacyThemeId) {
  if (THEME_MODES.includes(mode)) return mode;
  const leg = LEGACY_THEME_MAP[legacyThemeId];
  if (leg) return leg.mode;
  if (legacyThemeId?.startsWith('light')) return 'light';
  if (legacyThemeId?.startsWith('dark')) return 'dark';
  return DEFAULT_MODE;
}

export function normalizeAccentId(accentId, legacyThemeId) {
  if (ACCENT_IDS.includes(accentId)) return accentId;
  const leg = LEGACY_THEME_MAP[legacyThemeId];
  if (leg?.accent) return leg.accent;
  return DEFAULT_ACCENT;
}

export function normalizeBgId(id) {
  const mapped = LEGACY_BG_MAP[id] || id;
  if (ANIMATED_BACKGROUNDS.includes(mapped)) return mapped;
  if (STATIC_ART_BACKGROUNDS.includes(mapped)) return mapped;
  return DEFAULT_BG;
}

export function resolveEffectiveTheme(mode) {
  if (mode === 'light' || mode === 'dark') return mode;
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches;
  return prefersDark ? 'dark' : 'light';
}

export function labelThemeMode(id) {
  const key = `appearance.mode.${id}`;
  const label = t(key);
  return label === key ? id : label;
}

export function labelAccent(id) {
  const key = `appearance.accent.${id}`;
  const label = t(key);
  return label === key ? id : label;
}

export function labelBg(id) {
  const key = `appearance.bg.${id}`;
  const label = t(key);
  return label === key ? id : label;
}

export const UI_SKINS = ['pixel', 'nest'];

export function normalizeUiSkin(raw) {
  return raw === 'nest' ? 'nest' : 'pixel';
}

export function normalizeCustomAccentHex(raw) {
  const s = String(raw || '').trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(s)) return s.toLowerCase();
  if (/^[0-9A-Fa-f]{6}$/.test(s)) return `#${s.toLowerCase()}`;
  return '';
}

function applyCustomAccentVars(html, _config) {
  html.style.removeProperty('--blip-accent');
  html.style.removeProperty('--blip-glass-border');
  html.style.removeProperty('--blip-caret');
  delete html.dataset.accentCustom;
}

let autoThemeMql = null;
let autoThemeHandler = null;

const THEME_TOKENS = {
  dark: {
    '--blip-bg': '#0a0a0a',
    '--blip-text': '#e0e0e0',
    '--blip-muted': '#333333',
    '--blip-accent': '#00ffc8',
    '--blip-on-accent': '#0a0a0a',
    '--blip-danger': '#ff3366',
    '--blip-glass': 'rgba(20, 20, 20, 0.7)',
    '--blip-glass-border': '#00ffc8',
    '--blip-chat-incoming': 'rgba(20, 20, 20, 0.9)',
    '--blip-toast-bg': 'rgba(20, 20, 20, 0.92)',
    '--blip-input-bg': 'rgba(0, 0, 0, 0.25)',
    '--blip-caret': '#00ffc8',
    '--blip-bg-layer-opacity': '0.55',
  },
  light: {
    '--blip-bg': '#f4f0e8',
    '--blip-text': '#1c1914',
    '--blip-muted': '#8a8278',
    '--blip-accent': '#0f766e',
    '--blip-on-accent': '#f4f0e8',
    '--blip-danger': '#c2410c',
    '--blip-glass': 'rgba(255, 255, 255, 0.82)',
    '--blip-glass-border': '#0f766e',
    '--blip-chat-incoming': 'rgba(255, 255, 255, 0.92)',
    '--blip-toast-bg': 'rgba(255, 252, 248, 0.96)',
    '--blip-input-bg': 'rgba(255, 255, 255, 0.7)',
    '--blip-caret': '#0f766e',
    '--blip-bg-layer-opacity': '0.4',
  },
};

function paintThemeTokens(html, effective) {
  const tokens = THEME_TOKENS[effective] || THEME_TOKENS.dark;
  for (const [key, value] of Object.entries(tokens)) {
    html.style.setProperty(key, value);
  }
  html.style.colorScheme = effective;
  html.style.background = tokens['--blip-bg'];
  document.body.style.background = tokens['--blip-bg'];
  document.body.style.color = tokens['--blip-text'];
  const root = document.getElementById('app') || document.getElementById('root');
  if (root) {
    root.style.background = tokens['--blip-bg'];
    root.style.color = tokens['--blip-text'];
  }
}

export function applyAppearance(config) {
  const html = document.documentElement;
  const mode = normalizeThemeMode(config?.theme || config?.themeMode, config?.themeId);
  const accent = DEFAULT_ACCENT;
  const bg = DEFAULT_BG;
  const effective = resolveEffectiveTheme(mode);
  const skin = normalizeUiSkin(config?.uiSkin);

  html.dataset.themeMode = mode;
  html.dataset.theme = effective;
  html.dataset.accent = accent;
  html.dataset.animatedBg = bg;
  html.dataset.uiSkin = skin;
  delete html.dataset.callWindow;
  html.dataset.reactiveBg = '0';
  delete html.dataset.accentCustom;
  paintThemeTokens(html, effective);
  syncReducedMotion(config);
  syncUiMotionFlag(config);
  applyUiPreferences({
    ...config,
    uiFontScale: 1,
    chatFontScale: 1,
    uiDensity: 'comfortable',
  });

  if (autoThemeMql && autoThemeHandler) {
    try {
      autoThemeMql.removeEventListener('change', autoThemeHandler);
    } catch {
      autoThemeMql.removeListener?.(autoThemeHandler);
    }
    autoThemeMql = null;
    autoThemeHandler = null;
  }
  if (mode === 'auto' && window.matchMedia) {
    autoThemeMql = window.matchMedia('(prefers-color-scheme: dark)');
    autoThemeHandler = () => {
      const next = resolveEffectiveTheme('auto');
      html.dataset.theme = next;
      paintThemeTokens(html, next);
    };
    try {
      autoThemeMql.addEventListener('change', autoThemeHandler);
    } catch {
      autoThemeMql.addListener?.(autoThemeHandler);
    }
  }
}

function clampScale(n, min, max, fallback = 1) {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

export function applyUiPreferences(config) {
  const html = document.documentElement;
  const density = config?.uiDensity === 'compact' ? 'compact' : 'comfortable';
  html.dataset.uiDensity = density;
  const uiScale = clampScale(config?.uiFontScale, 0.85, 1.25, 1);
  const chatScale = clampScale(config?.chatFontScale, 0.85, 1.35, 1);
  html.style.setProperty('--ui-font-scale', String(uiScale));
  html.style.setProperty('--chat-font-scale', String(chatScale));
  const glass = clampScale(config?.nestGlassStrength, 0.6, 1.4, 1);
  const radius = clampScale(config?.nestRadiusScale, 0.75, 1.35, 1);
  html.style.setProperty('--nest-glass-strength', String(glass));
  html.style.setProperty('--nest-radius-scale', String(radius));
}

export function applyCallWindowAppearance(config) {
  const html = document.documentElement;
  const mode = normalizeThemeMode(config?.themeMode, config?.themeId);
  const accent = normalizeAccentId(config?.accentId, config?.themeId);
  html.dataset.themeMode = mode;
  html.dataset.theme = resolveEffectiveTheme(mode);
  html.dataset.accent = accent;
  html.dataset.animatedBg = 'none';
  html.dataset.callWindow = '1';
  html.dataset.reactiveBg = '0';
  html.dataset.uiSkin = normalizeUiSkin(config?.uiSkin);
  applyCustomAccentVars(html, config);
  syncReducedMotion(config);
  syncUiMotionFlag(config);
}

export function syncReducedMotion(config) {
  const html = document.documentElement;
  const reduce =
    config?.reduceMotion === true ||
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  html.dataset.reducedMotion = reduce ? '1' : '0';
}

export function syncUiMotionFlag(config) {
  const html = document.documentElement;
  const osReduce = !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const enabled = config?.uiMotion !== false && !osReduce;
  html.dataset.uiMotion = enabled ? '1' : '0';
  return enabled;
}

export function listenReducedMotion(cb, getConfig) {
  const mqMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const mqScheme = window.matchMedia?.('(prefers-color-scheme: dark)');
  const fn = () => {
    const cfg = getConfig?.();
    if (cfg) applyAppearance(cfg);
    syncReducedMotion(cfg);
    syncUiMotionFlag(cfg);
    cb?.();
  };
  mqMotion?.addEventListener('change', fn);
  mqScheme?.addEventListener('change', fn);
  return () => {
    mqMotion?.removeEventListener('change', fn);
    mqScheme?.removeEventListener('change', fn);
  };
}
