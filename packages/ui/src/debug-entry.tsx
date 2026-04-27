import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import type { ReviewBootstrapPayload } from "@diff/core";

import { App } from "./app";
import { ThemeProvider } from "./components/theme-provider";
import "./styles/globals.css";

const PAYLOAD_URL = "/__review_payload__";
const PAYLOAD_POLL_MS = 1000;

function DebugReviewRoot() {
  const [payload, setPayload] = useState<ReviewBootstrapPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastPayloadRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPayload() {
      try {
        const response = await fetch(`${PAYLOAD_URL}?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(
            `Failed to load review payload (${response.status} ${response.statusText}).`,
          );
        }

        const text = await response.text();
        if (cancelled || text === lastPayloadRef.current) {
          return;
        }

        const nextPayload = JSON.parse(text) as ReviewBootstrapPayload;
        lastPayloadRef.current = text;
        setPayload(nextPayload);
        setError(null);
      } catch (nextError) {
        if (cancelled) {
          return;
        }

        const message =
          nextError instanceof Error ? nextError.message : String(nextError);
        setError(message);
      }
    }

    void loadPayload();
    const interval = window.setInterval(() => {
      void loadPayload();
    }, PAYLOAD_POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  if (error) {
    return (
      <DebugState
        title="Unable To Load Review Payload"
        body={error}
        tone="danger"
      />
    );
  }

  if (payload == null) {
    return (
      <DebugState
        title="Loading Review Payload"
        body={`Waiting for ${PAYLOAD_URL}...`}
      />
    );
  }

  return (
    <ThemeProvider>
      <App payload={payload} />
    </ThemeProvider>
  );
}

function DebugState({
  body,
  title,
  tone = "neutral",
}: {
  body: string;
  title: string;
  tone?: "danger" | "neutral";
}) {
  const borderColor = tone === "danger" ? "#f5c2c7" : "#d0d7de";
  const background = tone === "danger" ? "#fff5f5" : "#f6f8fa";
  const foreground = tone === "danger" ? "#a40e26" : "#24292f";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        background: "#ffffff",
        color: foreground,
      }}
    >
      <div
        style={{
          maxWidth: "720px",
          width: "100%",
          border: `1px solid ${borderColor}`,
          borderRadius: "12px",
          padding: "20px",
          background,
          boxShadow: "0 12px 40px rgba(15, 23, 42, 0.08)",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: 600,
          }}
        >
          {title}
        </h1>
        <pre
          style={{
            margin: "12px 0 0",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            fontSize: "13px",
            lineHeight: 1.5,
            fontFamily:
              'ui-monospace, "SFMono-Regular", "SF Mono", Menlo, monospace',
          }}
        >
          {body}
        </pre>
      </div>
    </div>
  );
}

const mountNode = document.getElementById("root");

if (mountNode == null) {
  throw new Error("Missing review app mount node.");
}

createRoot(mountNode).render(
  <StrictMode>
    <DebugReviewRoot />
  </StrictMode>,
);
