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

export interface ReviewFileVersion {
  path: string;
  content: string;
  isBinary: boolean;
}

export interface ReviewFileDescriptor {
  path: string;
  previousPath?: string;
  status: ReviewFileStatus;
  additions?: number;
  deletions?: number;
  oldFile?: ReviewFileVersion;
  newFile?: ReviewFileVersion;
}

export interface ReviewSession {
  id: string;
  cwd: string;
  root: string;
  scope: ReviewScope;
  files: ReviewFileDescriptor[];
  createdAt: string;
}
