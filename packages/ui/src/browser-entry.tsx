import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import type { ReviewBootstrapPayload } from "@diff/core";

import { App } from "./app";
import { ThemeProvider } from "./components/theme-provider";
import "./styles/globals.css";

declare global {
  interface Window {
    __DIFF_BOOTSTRAP__?: ReviewBootstrapPayload;
    glimpse?: {
      send(message: unknown): void;
    };
  }
}

const payload = window.__DIFF_BOOTSTRAP__;
const mountNode = document.getElementById("root");

if (payload == null) {
  throw new Error("Missing review bootstrap payload.");
}

if (mountNode == null) {
  throw new Error("Missing review app mount node.");
}

createRoot(mountNode).render(
  <StrictMode>
    <ThemeProvider>
      <App
        payload={payload}
        onClose={() => {
          window.glimpse?.send({ type: "close" });
        }}
      />
    </ThemeProvider>
  </StrictMode>,
);
