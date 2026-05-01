import type { ReviewFileDescriptor, ReviewScope } from "@diff/core";

import { AppHeader } from "@/components/app-header";
import { ReviewLayout } from "@/components/review-layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Changes } from "@/features/changes";
import { CommentsPanel, useCommentStore } from "@/features/comments";
import { FileTree } from "@/features/file-tree";

interface Props {
  files: ReviewFileDescriptor[];
  initialCommentsPanelOpen: boolean;
  scope: ReviewScope;
  onClose?: () => void;
}

export function ReviewShell({
  files,
  initialCommentsPanelOpen,
  scope,
  onClose,
}: Props) {
  const hasChanges = files.length > 0;
  const commentCount = useCommentStore((state) => state.comments.length);

  return (
    <TooltipProvider>
      <ReviewLayout
        hasChanges={hasChanges}
        initialFileTreeOpen={hasChanges}
        initialCommentsPanelOpen={initialCommentsPanelOpen}
        fileTree={<FileTree files={files} />}
        changes={<Changes scope={scope} files={files} />}
        comments={<CommentsPanel />}
        renderHeader={({ commentsPanelOpen, toggleCommentsPanel, toggleFileTree }) => (
          <AppHeader
            handleAppClose={onClose}
            fileCount={files.length}
            hasChanges={hasChanges}
            commentsPanelOpen={commentsPanelOpen}
            commentCount={commentCount}
            onToggleFileTree={toggleFileTree}
            onToggleCommentsPanel={toggleCommentsPanel}
          />
        )}
      />
    </TooltipProvider>
  );
}
