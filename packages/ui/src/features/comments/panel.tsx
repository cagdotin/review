import type { Comment } from "@diff/core";
import { Copy } from "lucide-react";
import { memo, useCallback, useMemo } from "react";

import { Button } from "../../components/ui/button";
import { CommentCard } from "./comment-card";
import { useCommentStore } from "./state/store";
import { formatCommentsForClipboard } from "./state/utils";

function sortComments(comments: Comment[]): Comment[] {
  return [...comments].sort((left, right) => {
    if (left.filePath !== right.filePath) {
      return left.filePath.localeCompare(right.filePath);
    }

    if (left.line !== right.line) {
      return left.line - right.line;
    }

    return left.createdAt.localeCompare(right.createdAt);
  });
}

export const CommentsPanel = memo(function CommentsPanel() {
  const comments = useCommentStore((state) => state.comments);
  const deleteComment = useCommentStore((state) => state.deleteComment);

  const sortedComments = useMemo(() => sortComments(comments), [comments]);

  const copyComments = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(formatCommentsForClipboard(comments));
    } catch {
      console.log("error copying comments");
    }
  }, [comments]);

  return (
    <div className="flex h-full flex-col border-l bg-background">
      <div className="flex items-center justify-between gap-3 border-b px-3 py-2">
        <div className="text-sm font-medium">Comments</div>

        <Button
          variant="outline"
          size="icon-xs"
          aria-label="Copy comments"
          onClick={copyComments}
          disabled={comments.length === 0}
        >
          <Copy className="size-3" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4 p-3">
          {sortedComments.length === 0 && (
            <div className="rounded-lg border border-dashed p-6 text-center">
              <p className="text-sm font-medium">No comments yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Select diff lines, write comments, then copy them into the
                agent.
              </p>
            </div>
          )}

          {sortedComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              handleDelete={() => deleteComment(comment.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
