import { createRoot, type Root } from "react-dom/client";

/** First CraftUI screen on React — empty achievements (CraftUI 1.0). */
export function AchievementsPanel() {
  return (
    <div className="settings-panel settings-panel--achievements settings-panel--centered">
      <div className="settings-panel-title-row">
        <h2 className="settings-panel-title">Achievements</h2>
      </div>
      <p className="hint settings-empty-hint">Nothing here yet.</p>
    </div>
  );
}

export function mountAchievementsPanel(el: HTMLElement): () => void {
  const root: Root = createRoot(el);
  root.render(<AchievementsPanel />);
  return () => root.unmount();
}
