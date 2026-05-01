import type { FileDiffMetadata } from "@pierre/diffs";

export type ReviewScopeKind = "working-tree" | "commit" | "selection";

export interface ReviewScope {
  kind: ReviewScopeKind;
  label: string;
  baseRef?: string;
  headRef?: string;
}

export type ReviewFileStatus =
  | "added"
  | "modified"
  | "deleted"
  | "renamed"
  | "untracked";

export interface ReviewFileDescriptor {
  path: string;
  previousPath?: string;
  status: ReviewFileStatus;
  additions?: number;
  deletions?: number;
  patch?: string;
  fileDiff?: FileDiffMetadata;
  isBinary?: boolean;
  binaryMessage?: string;
}

export interface ReviewSession {
  id: string;
  cwd: string;
  root: string;
  scope: ReviewScope;
  files: ReviewFileDescriptor[];
  createdAt: string;
}
