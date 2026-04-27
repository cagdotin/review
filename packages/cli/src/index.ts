#!/usr/bin/env node

import {
  CORE_PACKAGE_NAME,
  createGitReviewRepositoryLoader,
  type ReviewBootstrapPayload,
  type ReviewLaunchRequest,
  type ReviewReturnTarget,
} from "@diff/core";

import { openLocalReviewWindow } from "./review-window.js";

export interface CliLaunchOptions {
  cwd: string;
  args: readonly string[];
  returnTarget?: ReviewReturnTarget;
}

interface ParsedCliArgs {
  cwd: string;
  filePaths: string[];
  dryRun: boolean;
  watch: boolean;
  help: boolean;
}

export function createCliLaunchRequest(
  options: CliLaunchOptions,
): ReviewLaunchRequest {
  return {
    cwd: options.cwd,
    mode: "working-tree",
    filePaths: options.args.filter((value) => value.length > 0),
    returnTarget: options.returnTarget ?? { kind: "stdout" },
  };
}

export function formatCliLaunchPlan(request: ReviewLaunchRequest): string {
  const files =
    request.filePaths !== undefined && request.filePaths.length > 0
      ? request.filePaths.join(", ")
      : "all changed files";

  return [
    "diff review CLI",
    `engine=${CORE_PACKAGE_NAME}`,
    `cwd=${request.cwd}`,
    `mode=${request.mode}`,
    `files=${files}`,
    `returnTarget=${request.returnTarget.kind}`,
  ].join("\n");
}

export async function main(
  args: readonly string[] = process.argv.slice(2),
): Promise<void> {
  const parsed = parseCliArgs(args);
  if (parsed.help) {
    process.stdout.write(`${formatHelpText()}\n`);
    return;
  }

  const request = createCliLaunchRequest({
    cwd: parsed.cwd,
    args: parsed.filePaths,
  });

  const loader = createGitReviewRepositoryLoader();
  const session = await loader.loadSession({
    ...request,
    includeUntracked: true,
  });
  const payload: ReviewBootstrapPayload = {
    request,
    session,
  };

  if (parsed.dryRun) {
    process.stdout.write(`${formatCliLaunchPlan(request)}\n\n`);
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    return;
  }

  await openLocalReviewWindow(payload, { watch: parsed.watch });
}

function parseCliArgs(args: readonly string[]): ParsedCliArgs {
  const parsed: ParsedCliArgs = {
    cwd: process.cwd(),
    filePaths: [],
    dryRun: false,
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

    if (value === "--dry-run") {
      parsed.dryRun = true;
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

function formatHelpText(): string {
  return [
    "diff-review",
    "",
    "Usage:",
    "  bun packages/cli/src/index.ts [--cwd PATH] [--dry-run] [file ...]",
    "",
    "Options:",
    "  --cwd PATH   Run the review against a different repository root or subdirectory",
    "  --dry-run    Load the review session and print it instead of opening a window",
    "  --watch, -w  Watch the UI bundle and reload the window on changes",
    "  --help       Show this help text",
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
