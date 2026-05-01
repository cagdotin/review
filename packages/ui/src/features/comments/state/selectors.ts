import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import type { Comment } from "@diff/core";
import type { SelectedLineRange } from "@pierre/diffs";

import { useCommentStore } from "./store";

const EMPTY_COMMENTS: Comment[] = [];

export function useCommentsForFile(filePath: string): Comment[] {
  return useCommentStore(
    useShallow((state) => {
      const comments = state.comments.filter(
        (comment) => comment.filePath === filePath,
      );

      return comments.length > 0 ? comments : EMPTY_COMMENTS;
    }),
  );
}

export function useSelectionForFile(
  filePath: string,
): SelectedLineRange | null {
  return useCommentStore((state) =>
    state.selection?.path === filePath ? state.selection.range : null,
  );
}

export function useCommentCounts() {
  const comments = useCommentStore((state) => state.comments);

  return useMemo(() => {
    const counts: Record<string, number> = Object.create(null);

    for (const comment of comments) {
      counts[comment.filePath] = (counts[comment.filePath] ?? 0) + 1;
    }

    return counts;
  }, [comments]);
}
