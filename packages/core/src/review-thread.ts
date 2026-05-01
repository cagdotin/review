export type ReviewCommentSide = "additions" | "deletions";

export interface Comment {
  id: string;
  parentId?: string;
  filePath: string;
  line: number;
  side: ReviewCommentSide;
  endLine?: number;
  endSide?: ReviewCommentSide;
  body: string;
  createdAt: string;
}

export interface ReviewBootstrapState {
  comments?: Comment[];
}
