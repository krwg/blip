import { createRoot, type Root } from "react-dom/client";
import { PanelTitle, SettingsPanel, Hint } from "./primitives";

/** First CraftUI screen on React — empty achievements (CraftUI 1.0). */
export function AchievementsPanel() {
  return (
    <SettingsPanel className="settings-panel--achievements">
      <PanelTitle>Achievements</PanelTitle>
      <Hint>Nothing here yet.</Hint>
    </SettingsPanel>
  );
}

export function mountAchievementsPanel(el: HTMLElement): () => void {
  const root: Root = createRoot(el);
  root.render(<AchievementsPanel />);
  return () => root.unmount();
}
