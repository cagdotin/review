export type ReviewStatus = "idle" | "loading" | "ready" | "error";

export type ReviewScopeOption = {
  id: string;
  label: string;
  description?: string;
};

export type ReviewFileSummary = {
  id: string;
  path: string;
  changeKind?: "added" | "modified" | "deleted" | "renamed";
  commentCount?: number;
};
