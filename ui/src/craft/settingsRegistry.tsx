import type { ComponentType } from "react";
import { mountCraftComponent } from "./mount";
import { AchievementsPanel } from "./AchievementsPanel";
import { AboutPanel } from "./panels/AboutPanel";
import { AppearancePanel } from "./panels/AppearancePanel";
import { SoundPanel } from "./panels/SoundPanel";
import { SystemPanel } from "./panels/SystemPanel";
import { NotificationsPanel } from "./panels/NotificationsPanel";
import { ShortcutsPanel } from "./panels/ShortcutsPanel";
import { TransferPanel } from "./panels/TransferPanel";
import { CallPanel } from "./panels/CallPanel";
import { PrivacyPanel } from "./panels/PrivacyPanel";
import { NetworkPanel } from "./panels/NetworkPanel";
import { UpdatesPanel } from "./panels/UpdatesPanel";
import { ProfilePanel } from "./panels/ProfilePanel";
import { DeveloperPanel } from "./panels/DeveloperPanel";
import type { CraftPanelCtx } from "./primitives";

type PanelProps = { ctx: CraftPanelCtx };

const WITH_CTX: Record<string, ComponentType<PanelProps>> = {
  appearance: AppearancePanel,
  sound: SoundPanel,
  system: SystemPanel,
  notifications: NotificationsPanel,
  transfer: TransferPanel,
  call: CallPanel,
  privacy: PrivacyPanel,
  network: NetworkPanel,
  profile: ProfilePanel,
  developer: DeveloperPanel,
  about: AboutPanel as ComponentType<PanelProps>,
};

const STATIC: Record<string, ComponentType> = {
  achievements: AchievementsPanel,
  shortcuts: ShortcutsPanel,
  updates: UpdatesPanel,
};

export const REACT_SETTINGS_SECTIONS = [
  ...Object.keys(WITH_CTX),
  ...Object.keys(STATIC),
];

export function mountSettingsSection(
  section: string,
  el: HTMLElement,
  ctx: CraftPanelCtx,
): (() => void) | null {
  if (STATIC[section]) {
    return mountCraftComponent(el, STATIC[section], {});
  }
  const Comp = WITH_CTX[section];
  if (!Comp) return null;
  return mountCraftComponent(el, Comp, { ctx });
}
