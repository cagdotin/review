import {
  createCliLaunchRequest,
  formatCliLaunchPlan,
  type CliLaunchOptions,
} from "@diff/cli";
import type { ReviewLaunchRequest, ReviewReturnTarget } from "@diff/core";

export interface PiAdapterOptions {
  cwd: string;
  filePaths?: readonly string[];
  commandId?: string;
}

export interface PiAdapterLaunchPlan {
  request: ReviewLaunchRequest;
  preview: string;
}

export function createPiReturnTarget(commandId?: string): ReviewReturnTarget {
  return {
    kind: "pi",
    destination: commandId,
  };
}

export function createPiLaunchPlan(
  options: PiAdapterOptions,
): PiAdapterLaunchPlan {
  const cliOptions: CliLaunchOptions = {
    cwd: options.cwd,
    args: options.filePaths ?? [],
    returnTarget: createPiReturnTarget(options.commandId),
  };
  const request = createCliLaunchRequest(cliOptions);

  return {
    request,
    preview: formatCliLaunchPlan(request),
  };
}
