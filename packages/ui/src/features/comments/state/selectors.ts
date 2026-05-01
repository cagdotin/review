import type { Comment } from "@diff/core";
import type { SelectedLineRange } from "@pierre/diffs";

import { useCommentStore } from "./store";

const EMPTY_COMMENTS: Comment[] = [];
const EMPTY_COUNTS: Record<string, number> = Object.freeze(Object.create(null));

export function useCommentsForFile(filePath: string): Comment[] {
  return useCommentStore(
    (state) => state.commentsByFilePath[filePath] ?? EMPTY_COMMENTS,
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
  return useCommentStore(
    (state) => state.commentCountsByFilePath ?? EMPTY_COUNTS,
  );
}
