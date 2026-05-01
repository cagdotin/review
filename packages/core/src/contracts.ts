import type { ReviewResult } from "./review-result.js";
import type { ReviewSession } from "./review-session.js";
import type { ReviewBootstrapState } from "./review-thread.js";

export type ReviewReturnTargetKind = "stdout" | "pi";

export interface ReviewReturnTarget {
  kind: ReviewReturnTargetKind;
  destination?: string;
}

export interface ReviewLaunchRequest {
  cwd: string;
  mode: "working-tree" | "head" | "custom";
  filePaths?: string[];
  returnTarget: ReviewReturnTarget;
}

export interface ReviewBootstrapPayload {
  request: ReviewLaunchRequest;
  session: ReviewSession;
  initialState?: ReviewBootstrapState;
}

export interface ReviewSubmitMessage {
  session: ReviewSession;
  result: ReviewResult;
}
