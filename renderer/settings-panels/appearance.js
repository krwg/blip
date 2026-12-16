import {
  THEME_MODES,
  applyAppearance,
  labelThemeMode,
  normalizeThemeMode,
  normalizeUiSkin,
} from '../appearance.js';
import {
  buildThemedSelect,
  fillSettingsDropdown,
  buildSectionSubtitleRow,
  createPixelToggle,
  createPixelHintIcon,
} from '../settings-ui.js';
import { t } from '../i18n.js';

function appendAppearanceControl(parent, controlEl) {
  const wrap = document.createElement('div');
  wrap.className = 'settings-appearance-control';
  wrap.appendChild(controlEl);
  parent.appendChild(wrap);
}

/** CraftUI 1.0: theme + Nest toggle + Win/Mac chrome. No accent / backgrounds / size scales. */
export function buildAppearanceSection({ getState, saveConfig }) {
  const state = getState();
  const block = document.createElement('div');
  block.className = 'settings-appearance-wrap settings-appearance-wrap--centered';
  const curMode = normalizeThemeMode(state.config.themeMode, state.config.themeId);
  const curSkin = normalizeUiSkin(state.config.uiSkin);

  const nestToggle = createPixelToggle({
    checked: curSkin === 'nest',
    labelKey: 'settings.nest_ui',
    onChange: async (checked) => {
      const next = await saveConfig({ uiSkin: checked ? 'nest' : 'pixel' });
      state.config = next;
      applyAppearance(state.config);
    },
  });
  const nestRow = document.createElement('div');
  nestRow.className = 'settings-toggle-with-hint';
  nestRow.appendChild(nestToggle.el);
  nestRow.appendChild(createPixelHintIcon('settings.nest_ui_hint'));
  block.appendChild(nestRow);

  block.appendChild(buildSectionSubtitleRow('settings.appearance_theme'));
  const modeOpts = THEME_MODES.map((id) => ({ value: id, label: labelThemeMode(id) }));
  const modeSelect = buildThemedSelect();
  fillSettingsDropdown(modeSelect, modeOpts, curMode, async (id) => {
    state.config = await saveConfig({
      themeMode: id,
      accentId: 'mint',
      animatedBgId: 'none',
      accentCustomHex: '',
      reactiveBackground: false,
    });
    applyAppearance(state.config);
  });
  appendAppearanceControl(block, modeSelect);

  block.appendChild(buildSectionSubtitleRow('settings.dev_window_controls'));
  const chromeOpts = [
    { value: 'auto', label: t('settings.dev_window_controls_auto') },
    { value: 'windows', label: t('settings.dev_window_controls_windows') },
    { value: 'mac', label: t('settings.dev_window_controls_mac') },
  ];
  const chromeSelect = buildThemedSelect();
  fillSettingsDropdown(
    chromeSelect,
    chromeOpts,
    String(state.config?.windowControlStyle || 'auto'),
    async (value) => {
      const next =
        value === 'mac' || value === 'windows' ? value : 'auto';
      state.config = await saveConfig({ windowControlStyle: next });
      // Title bar rebuilds via onConfigUpdated; ensure local state is current.
      window.dispatchEvent(new CustomEvent('blip-window-chrome-changed'));
    },
  );
  appendAppearanceControl(block, chromeSelect);

  const uiMotionToggle = createPixelToggle({
    checked: state.config.uiMotion !== false,
    labelKey: 'settings.ui_motion',
    onChange: async (checked) => {
      state.config = await saveConfig({ uiMotion: checked });
      applyAppearance(state.config);
    },
  });
  const uiMotionRow = document.createElement('div');
  uiMotionRow.className = 'settings-toggle-with-hint';
  uiMotionRow.appendChild(uiMotionToggle.el);
  uiMotionRow.appendChild(createPixelHintIcon('settings.ui_motion_hint'));
  block.appendChild(uiMotionRow);

  const motionToggle = createPixelToggle({
    checked: !!state.config.reduceMotion,
    labelKey: 'settings.reduce_motion',
    onChange: async (checked) => {
      state.config = await saveConfig({ reduceMotion: checked });
      applyAppearance(state.config);
    },
  });
  const motionRow = document.createElement('div');
  motionRow.className = 'settings-toggle-with-hint';
  motionRow.appendChild(motionToggle.el);
  motionRow.appendChild(createPixelHintIcon('settings.motion_hint'));
  block.appendChild(motionRow);

  return block;
}
