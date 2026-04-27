/// <reference path="./glimpseui.d.ts" />

import { readFileSync, watch } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
import { open, type GlimpseWindow } from "glimpseui";

import type { ReviewBootstrapPayload } from "@diff/core";

interface ReviewBrowserBundle {
  css: string;
  javascript: string;
}

export interface ReviewWindowOptions {
  watch?: boolean;
}

export async function openLocalReviewWindow(
  payload: ReviewBootstrapPayload,
  options: ReviewWindowOptions = {},
): Promise<void> {
  const bundle = readBrowserBundle();

  return await new Promise((resolvePromise, reject) => {
    const windowTitle = `diff review \u2022 ${lastPathSegment(payload.session.root)}`;
    const win = open(renderReviewHtml(payload, bundle), {
      width: 1380,
      height: 900,
      title: windowTitle,
    });

    win.on("message", (data: unknown) => {
      if (isCloseMessage(data)) {
        win.close();
      }
    });

    let watcher: ReturnType<typeof watch> | undefined;

    if (options.watch) {
      watcher = watchAndReload(win, payload);
    }

    win.on("closed", () => {
      watcher?.close();
      resolvePromise();
    });

    win.on("error", (error: Error) => {
      watcher?.close();
      reject(error);
    });
  });
}

function watchAndReload(
  win: GlimpseWindow,
  payload: ReviewBootstrapPayload,
): ReturnType<typeof watch> {
  const distDir = resolveUiDistDir();
  let debounce: ReturnType<typeof setTimeout> | undefined;

  const watcher = watch(distDir, (_event, filename) => {
    if (!filename?.endsWith(".js") && !filename?.endsWith(".css")) return;

    clearTimeout(debounce);
    debounce = setTimeout(() => {
      try {
        const bundle = readBrowserBundle();
        win.setHTML(renderReviewHtml(payload, bundle));
      } catch {
        // bundle may be mid-write, ignore and wait for next event
      }
    }, 200);
  });

  return watcher;
}

function readBrowserBundle(): ReviewBrowserBundle {
  const uiDistDir = resolveUiDistDir();
  const javascript = readFileSync(resolve(uiDistDir, "browser-bundle.js"), "utf-8");
  const css = readFileSync(resolve(uiDistDir, "browser-bundle.css"), "utf-8");

  if (javascript.length === 0) {
    throw new Error("Failed to load the review UI bundle.");
  }

  return { css, javascript };
}

function resolveUiDistDir(): string {
  if (typeof import.meta.resolve === "function") {
    const uiIndexUrl = import.meta.resolve("@diff/ui");
    return resolve(dirname(fileURLToPath(uiIndexUrl)), "..", "dist");
  }

  return fileURLToPath(new URL("../../ui/dist", import.meta.url));
}

function renderReviewHtml(
  payload: ReviewBootstrapPayload,
  bundle: ReviewBrowserBundle,
): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>diff review</title>
  <style>${bundle.css}</style>
</head>
<body>
  <div id="root"></div>
  <script>window.__DIFF_BOOTSTRAP__=${serializeForInlineScript(payload)};</script>
  <script>${bundle.javascript}</script>
</body>
</html>`;
}

function serializeForInlineScript(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

function isCloseMessage(data: unknown): data is { type: "close" } {
  return typeof data === "object" && data != null && "type" in data && data.type === "close";
}

function lastPathSegment(path: string): string {
  const parts = path.split("/").filter((part) => part.length > 0);
  return parts[parts.length - 1] ?? path;
}
