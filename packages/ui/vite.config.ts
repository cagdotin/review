import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

const DEFAULT_PAYLOAD_FILE = "/tmp/diff-review-browser-payload.json";

function reviewPayloadPlugin(): Plugin {
  return {
    name: "review-payload-plugin",
    configureServer(server) {
      server.middlewares.use("/__review_payload__", async (_req, res) => {
        const payloadFile =
          process.env.DIFF_REVIEW_PAYLOAD_FILE ?? DEFAULT_PAYLOAD_FILE;

        try {
          const contents = await readFile(payloadFile, "utf8");
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(contents);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);
          res.statusCode = 503;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(
            `Review payload is unavailable.\nfile=${payloadFile}\nerror=${message}\n`,
          );
        }
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [tailwindcss(), react(), reviewPayloadPlugin()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify(
      command === "serve" ? "development" : "production",
    ),
  },
  build: {
    lib: {
      entry: resolve(__dirname, "src/browser-entry.tsx"),
      formats: ["iife"],
      name: "DiffReviewUI",
      fileName: () => "browser-bundle.js",
    },
    rollupOptions: {
      output: {
        assetFileNames: "browser-bundle.[ext]",
      },
    },
    cssMinify: true,
    minify: true,
    outDir: "dist",
  },
}));
