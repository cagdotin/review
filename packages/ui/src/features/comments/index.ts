export { useCommentDiffAnnotations } from "./adapters/diff-annotations";
export { CommentAnnotation } from "./annotation";
export { CommentsPanel } from "./panel";
export { CommentProvider, useCommentStore } from "./state/store";
export {
  useCommentCounts,
  useCommentsForFile,
  useSelectionForFile,
} from "./state/selectors";
export type {
  CommentAnnotationMetadata,
  CommentLineAnnotation,
  FileSelection,
} from "./state/types";
