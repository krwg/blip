import { useEffect, useRef, useState } from "react";

import "../../renderer/themes.css";
import "../../renderer/wallpaper-art.css";
import "../../renderer/styles.css";
import "../../renderer/motion.css";
import "../../renderer/nest-ui.css";
import "../../renderer/groups-ui.css";
import "../../renderer/trust.css";

export default function CraftHost() {
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    void (async () => {
      try {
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
