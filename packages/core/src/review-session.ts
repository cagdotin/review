export type ReviewScopeKind = "working-tree" | "commit" | "selection";

export interface ReviewScope {
  kind: ReviewScopeKind;
  label: string;
  baseRef?: string;
  headRef?: string;
}

export type ReviewFileStatus = "added" | "modified" | "deleted" | "renamed";

export interface ReviewFileDescriptor {
  path: string;
  status: ReviewFileStatus;
  additions?: number;
  deletions?: number;
}

export interface ReviewSession {
  id: string;
  cwd: string;
  scope: ReviewScope;
  files: ReviewFileDescriptor[];
  createdAt: string;
}
