#!/usr/bin/env node

import {
  CORE_PACKAGE_NAME,
  type ReviewLaunchRequest,
  type ReviewReturnTarget,
} from "@diff/core";

declare const process: {
  argv: string[];
  cwd(): string;
  stdout: {
    write(chunk: string): void;
  };
};

export interface CliLaunchOptions {
  cwd: string;
  args: readonly string[];
  returnTarget?: ReviewReturnTarget;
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
    "diff review CLI scaffold",
    `engine=${CORE_PACKAGE_NAME}`,
    `cwd=${request.cwd}`,
    `mode=${request.mode}`,
    `files=${files}`,
    `returnTarget=${request.returnTarget.kind}`,
  ].join("\n");
}

export function main(args: readonly string[] = process.argv.slice(2)): void {
  const request = createCliLaunchRequest({
    cwd: process.cwd(),
    args,
  });

  process.stdout.write(`${formatCliLaunchPlan(request)}\n`);
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  decodeURIComponent(new URL(import.meta.url).pathname) === process.argv[1];

if (isDirectExecution) {
  main();
}
