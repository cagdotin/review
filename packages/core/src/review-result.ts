export type ReviewCommentSeverity = "note" | "warning";

export type ReviewCommentAnchor =
  | {
      filePath: string;
      line: number;
    }
  | {
      filePath: string;
    };

export interface ReviewComment {
  anchor: ReviewCommentAnchor;
  severity: ReviewCommentSeverity;
  body: string;
}

export interface ReviewResult {
  summary: string;
  comments: ReviewComment[];
  submittedAt: string;
}
