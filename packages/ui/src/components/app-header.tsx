import { LucideX, MessageSquareText, Sidebar } from "lucide-react";

import { useLayoutStore } from "@/store/layout-store";

import { useCommentStore } from "../features/comments/state/store";
import { SettingsDropdown } from "./settings-dropdown";
import { Button } from "./ui/button";

interface Props {
  handleAppClose?: () => void;
  fileCount: number;
  hasChanges: boolean;
  onToggleFileTree: () => void;
  onToggleCommentsPanel: () => void;
}

export const AppHeader = ({
  handleAppClose,
  fileCount,
  hasChanges,
  onToggleFileTree,
  onToggleCommentsPanel,
}: Props) => {
  const commentCount = useCommentStore((state) => state.comments.length);
  const commentsPanelOpen = useLayoutStore((state) => state.commentsPanelOpen);

  return (
    <div className="flex justify-between border-b p-1">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={hasChanges ? "Toggle changed files" : "No changed files"}
          onClick={onToggleFileTree}
          disabled={!hasChanges}
        >
          <Sidebar className="size-3.5" />
        </Button>
        <span className="text-[0.75rem]">{fileCount} changes</span>
      </div>

      <div className="flex">
        <Button
          variant={commentsPanelOpen ? "secondary" : "ghost"}
          size="xs"
          aria-label={
            commentsPanelOpen ? "Hide comments panel" : "Show comments panel"
          }
          onClick={onToggleCommentsPanel}
        >
          <MessageSquareText className="size-3.5" />
          <span>{commentCount}</span>
        </Button>
        <SettingsDropdown />
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Close review"
          onClick={handleAppClose ?? undefined}
        >
          <LucideX className="size-3" />
        </Button>
      </div>
    </div>
  );
};
