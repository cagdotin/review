import { CommentCard } from "./comment-card";
import { CommentComposer } from "./comment-compoeser";
import { useCommentStore } from "./state/store";
import type { CommentAnnotationMetadata } from "./state/types";

interface Props {
  annotation: CommentAnnotationMetadata | null;
}

export function CommentAnnotation({ annotation }: Props) {
  const getComment = useCommentStore((state) => state.getComment);
  const deleteComment = useCommentStore((state) => state.deleteComment);

  if (!annotation) return;
  if (annotation.type === "composer") return <CommentComposer />;

  const comment = getComment(annotation.commentId);

  if (!comment) return;

  return (
    <CommentCard
      comment={comment}
      handleDelete={() => deleteComment(comment.id)}
    />
  );
}
