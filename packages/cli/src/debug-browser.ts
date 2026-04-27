import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { watch } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  createGitReviewRepositoryLoader,
  type ReviewBootstrapPayload,
} from "@diff/core";

import { createCliLaunchRequest } from "./index.js";

interface ParsedBrowserArgs {
  cwd: string;
  filePaths: string[];
  watch: boolean;
  help: boolean;
}

const DEFAULT_DEBUG_URL = "http://127.0.0.1:4173/";
const DEFAULT_PAYLOAD_PATH = "/tmp/diff-review-browser-payload.json";

export async function main(
  args: readonly string[] = process.argv.slice(2),
): Promise<void> {
  const parsed = parseBrowserArgs(args);
  if (parsed.help) {
    process.stdout.write(`${formatHelpText()}\n`);
    return;
  }

  const payloadFile = resolve(DEFAULT_PAYLOAD_PATH);
  const updatePayload = await createPayloadWriter(parsed.cwd, parsed.filePaths);
  await updatePayload(payloadFile);

  process.stdout.write(`diff review browser dev server\n`);
  process.stdout.write(`url=${DEFAULT_DEBUG_URL}\n`);
  process.stdout.write(`payload=${payloadFile}\n`);
  process.stdout.write(
    `payloadWatch=${parsed.watch ? "enabled" : "disabled"}\n\n`,
  );

  let payloadWatcher: ReturnType<typeof watch> | undefined;
  if (parsed.watch) {
    payloadWatcher = watchPayloadFile(parsed.cwd, updatePayload, payloadFile);
  }

  const uiDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../ui");
  const server = spawn("bun", ["run", "browser:dev"], {
    cwd: uiDir,
    env: {
      ...process.env,
      DIFF_REVIEW_PAYLOAD_FILE: payloadFile,
    },
    stdio: "inherit",
  });

  const cleanup = () => {
    payloadWatcher?.close();
    if (!server.killed) {
      server.kill("SIGINT");
    }
  };

  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);

  await new Promise<void>((resolvePromise, reject) => {
    server.on("exit", (code, signal) => {
      process.off("SIGINT", cleanup);
      process.off("SIGTERM", cleanup);
      payloadWatcher?.close();

      if (signal === "SIGINT" || code === 0) {
        resolvePromise();
        return;
      }

      reject(
        new Error(
          `Browser dev server exited unexpectedly (code=${code ?? "null"}, signal=${signal ?? "null"}).`,
        ),
      );
    });

    server.on("error", (error) => {
      process.off("SIGINT", cleanup);
      process.off("SIGTERM", cleanup);
      payloadWatcher?.close();
      reject(error);
    });
  });
}

function parseBrowserArgs(args: readonly string[]): ParsedBrowserArgs {
  const parsed: ParsedBrowserArgs = {
    cwd: process.cwd(),
    filePaths: [],
    watch: false,
    help: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const value = args[index];
    if (value == null) {
      continue;
    }

    if (value === "--help" || value === "-h") {
      parsed.help = true;
      continue;
    }

    if (value === "--watch" || value === "-w") {
      parsed.watch = true;
      continue;
    }

    if (value === "--cwd") {
      const nextValue = args[index + 1];
      if (nextValue == null || nextValue.startsWith("-")) {
        throw new Error("Expected a path after --cwd.");
      }

      parsed.cwd = nextValue;
      index += 1;
      continue;
    }

    if (value.startsWith("-")) {
      throw new Error(`Unknown option: ${value}`);
    }

    parsed.filePaths.push(value);
  }

  return parsed;
}

async function createPayloadWriter(cwd: string, filePaths: string[]) {
  const loader = createGitReviewRepositoryLoader();

  return async (payloadFile: string) => {
    const request = createCliLaunchRequest({
      cwd,
      args: filePaths,
    });

    const session = await loader.loadSession({
      ...request,
      includeUntracked: true,
    });
    const payload: ReviewBootstrapPayload = { request, session };

    await mkdir(dirname(payloadFile), { recursive: true });
    await writeFile(payloadFile, JSON.stringify(payload, null, 2));
  };
}

function watchPayloadFile(
  cwd: string,
  updatePayload: (payloadFile: string) => Promise<void>,
  payloadFile: string,
): ReturnType<typeof watch> {
  let debounce: ReturnType<typeof setTimeout> | undefined;

  return watch(
    cwd,
    {
      recursive: true,
    },
    (_eventType, filename) => {
      const normalized = filename?.replaceAll("\\", "/") ?? "";

      if (
        normalized.length === 0 ||
        normalized.startsWith(".git/") ||
        normalized.includes("/.git/") ||
        normalized.startsWith("node_modules/") ||
        normalized.includes("/node_modules/") ||
        normalized.startsWith("dist/") ||
        normalized.includes("/dist/")
      ) {
        return;
      }

      clearTimeout(debounce);
      debounce = setTimeout(() => {
        void updatePayload(payloadFile).catch((error: unknown) => {
          const message =
            error instanceof Error ? error.message : String(error);
          process.stderr.write(`Failed to refresh review payload: ${message}\n`);
        });
      }, 120);
    },
  );
}

function formatHelpText(): string {
  return [
    "diff review browser dev",
    "",
    "Usage:",
    "  bun run --cwd packages/cli browser [--cwd PATH] [--watch] [file ...]",
    "",
    "Options:",
    "  --cwd PATH   Run the review against a different repository root or subdirectory",
    "  --watch, -w  Refresh the review payload as repository files change",
    "  --help       Show this help text",
    "",
    `Opens a Vite-powered browser dev server at ${DEFAULT_DEBUG_URL}`,
    "with the current review payload served from a generated JSON file.",
  ].join("\n");
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  decodeURIComponent(new URL(import.meta.url).pathname) === process.argv[1];

if (isDirectExecution) {
  void main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}
