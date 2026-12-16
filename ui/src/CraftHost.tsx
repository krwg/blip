import { useEffect, useRef, useState } from "react";

/**
 * React shell that boots CraftUI 1.0 (renderer/) against window.blip.
 * Screens stay in renderer until ported to React components.
 */
export default function CraftHost() {
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    void (async () => {
      try {
        // Ensure bridge installed window.blip before Craft boot.
        await import("../bridge/blip-bridge.js");
        const { bootCraftUI } = await import("../../renderer/main.js");
        await bootCraftUI();
      } catch (err) {
        console.error("[CraftHost] boot failed", err);
        setError(err instanceof Error ? err.message : String(err));
      }
    })();
  }, []);

  return (
    <>
      <div id="app" />
      {error ? (
        <div className="craft-host-error" role="alert">
          CraftUI boot failed: {error}
        </div>
      ) : null}
    </>
  );
}
