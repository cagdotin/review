import { useEffect, useState } from "react";

export const useResizingPanels = () => {
  const [resizing, set_resizing] = useState(false);

  useEffect(() => {
    if (!resizing) return;

    const stop_resizing = () => set_resizing(false);

    window.addEventListener("pointerup", stop_resizing);
    window.addEventListener("pointercancel", stop_resizing);

    return () => {
      window.removeEventListener("pointerup", stop_resizing);
      window.removeEventListener("pointercancel", stop_resizing);
    };
  }, [resizing]);

  return { resizing, set_resizing };
};
