import { memo } from "react";
import type { ReviewFileDescriptor } from "@diff/core";

import { useViewedByPath } from "@/features/changes";
import { useCommentCounts } from "@/features/comments";
import { useActivePath, useSetActivePath } from "@/features/review-session";

import { FileTreeView } from "./file-tree-view";

export { FileTreeView } from "./file-tree-view";

interface Props {
  files: ReviewFileDescriptor[];
}

export const FileTree = memo(function FileTree({ files }: Props) {
  const commentCountsByPath = useCommentCounts();
  const viewedByPath = useViewedByPath();
  const activePath = useActivePath();
  const setActivePath = useSetActivePath();

  return (
    <FileTreeView
      files={files}
      activePath={activePath}
      viewedByPath={viewedByPath}
      commentCountsByPath={commentCountsByPath}
      onActivePathChange={setActivePath}
    />
  );
});
