import type { Comment } from "@diff/core";
import type { DiffLineAnnotation, SelectedLineRange } from "@pierre/diffs";

export interface FileSelection {
  path: Comment["filePath"];
  range: SelectedLineRange;
}

type ComposerAnnotationMetadata = {
  type: "composer";
};

type ExistingCommentAnnotationMetadata = {
  type: "comment";
  commentId: Comment["id"];
};

export type CommentAnnotationMetadata =
  | ComposerAnnotationMetadata
  | ExistingCommentAnnotationMetadata;

export type CommentLineAnnotation =
  DiffLineAnnotation<CommentAnnotationMetadata>;
