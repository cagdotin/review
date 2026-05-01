import type {
  ReviewBootstrapPayload,
  ReviewFileDescriptor,
  ReviewScope,
} from "@diff/core";

import { AppHeader } from "./components/app-header";
import { ReviewLayout } from "./components/review-layout";
import { TooltipProvider } from "./components/ui/tooltip";
import { Changes } from "./features/changes";
import { CommentsPanel } from "./features/comments/panel";
import { CommentProvider } from "./features/comments/state/provider";
import { FileTree } from "./features/file-tree";
import { DiffStoreProvider } from "./store/diff-store";
import { LayoutStoreProvider } from "./store/layout-store";

type Props = {
  payload: ReviewBootstrapPayload;
  onClose?: () => void;
};

export function App({ payload, onClose }: Props) {
  const files = payload.session.files;
  const initialComments = payload.initialState?.comments ?? [];

  return (
    <LayoutStoreProvider
      key={`layout:${payload.session.id}`}
      defaultSelectedPath={files[0]?.path ?? null}
    >
      <DiffStoreProvider key={`diff:${payload.session.id}`}>
        <CommentProvider
          key={`comments:${payload.session.id}`}
          comments={initialComments}
        >
          <ReviewAppShell
            files={files}
            initialCommentsPanelOpen={initialComments.length > 0}
            scope={payload.session.scope}
            onClose={onClose}
          />
        </CommentProvider>
      </DiffStoreProvider>
    </LayoutStoreProvider>
  );
}

interface ReviewAppShellProps {
  files: ReviewFileDescriptor[];
  initialCommentsPanelOpen: boolean;
  scope: ReviewScope;
  onClose?: () => void;
}

function ReviewAppShell({
  files,
  initialCommentsPanelOpen,
  scope,
  onClose,
}: ReviewAppShellProps) {
  const hasChanges = files.length > 0;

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
            onToggleFileTree={toggleFileTree}
            onToggleCommentsPanel={toggleCommentsPanel}
          />
        )}
      />
    </TooltipProvider>
  );
}
