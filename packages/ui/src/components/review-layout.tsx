import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  type PanelImperativeHandle,
  useDefaultLayout,
  usePanelRef,
} from "react-resizable-panels";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "@/lib/utils";

const safeLayoutStorage = {
  getItem(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Layout persistence is optional.
    }
  },
};

type HeaderRenderProps = {
  commentsPanelOpen: boolean;
  fileTreeOpen: boolean;
  toggleCommentsPanel: () => void;
  toggleFileTree: () => void;
};

type Props = {
  changes: ReactNode;
  comments: ReactNode;
  fileTree: ReactNode;
  hasChanges: boolean;
  initialCommentsPanelOpen: boolean;
  initialFileTreeOpen: boolean;
  renderHeader: (props: HeaderRenderProps) => ReactNode;
};

function isPanelOpen(panel: PanelImperativeHandle | null) {
  return panel != null && !panel.isCollapsed() && panel.getSize().asPercentage > 0;
}

export function ReviewLayout({
  changes,
  comments,
  fileTree,
  hasChanges,
  initialCommentsPanelOpen,
  initialFileTreeOpen,
  renderHeader,
}: Props) {
  const [fileTreeOpen, setFileTreeOpen] = useState(
    () => hasChanges && initialFileTreeOpen,
  );
  const [commentsPanelOpen, setCommentsPanelOpen] = useState(
    () => initialCommentsPanelOpen,
  );

  const fileTreeRef = usePanelRef();
  const commentsPanelRef = usePanelRef();

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "review-layout",
    panelIds: ["file-tree-panel", "changes-panel", "comments-panel"],
    storage: safeLayoutStorage,
  });

  const toggleFileTree = useCallback(() => {
    if (!hasChanges) return;

    const panel = fileTreeRef.current;
    if (!panel) return;

    if (isPanelOpen(panel)) {
      panel.collapse();
      setFileTreeOpen(false);
      return;
    }

    panel.expand();
    setFileTreeOpen(true);
  }, [fileTreeRef, hasChanges]);

  const toggleCommentsPanel = useCallback(() => {
    const panel = commentsPanelRef.current;
    if (!panel) return;

    if (isPanelOpen(panel)) {
      panel.collapse();
      setCommentsPanelOpen(false);
      return;
    }

    panel.expand();
    setCommentsPanelOpen(true);
  }, [commentsPanelRef]);

  const toggleFileTreeRef = useRef(toggleFileTree);
  toggleFileTreeRef.current = toggleFileTree;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;

      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      const modifier = event.metaKey ? "meta" : event.ctrlKey ? "ctrl" : null;

      if (!modifier || event.key.toLowerCase() !== "b") return;

      event.preventDefault();
      toggleFileTreeRef.current();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!hasChanges && fileTreeOpen) {
      fileTreeRef.current?.collapse();
      setFileTreeOpen(false);
    }
  }, [fileTreeOpen, fileTreeRef, hasChanges]);

  return (
    <div className="flex h-screen flex-col overflow-hidden text-foreground">
      {renderHeader({
        commentsPanelOpen,
        fileTreeOpen,
        toggleCommentsPanel,
        toggleFileTree,
      })}

      <ResizablePanelGroup
        defaultLayout={defaultLayout}
        onLayoutChanged={onLayoutChanged}
        direction="horizontal"
        className="flex-1"
      >
        <ResizablePanel
          className={cn(!hasChanges && "hidden")}
          id="file-tree-panel"
          panelRef={fileTreeRef}
          defaultSize={hasChanges && initialFileTreeOpen ? "25%" : "0%"}
          minSize="10%"
          maxSize="40%"
          collapsible
          onResize={(size) => setFileTreeOpen(hasChanges && size.asPercentage > 0)}
        >
          {fileTree}
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel id="changes-panel" defaultSize="75%">
          {changes}
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel
          id="comments-panel"
          panelRef={commentsPanelRef}
          defaultSize={initialCommentsPanelOpen ? "25%" : "0%"}
          minSize="20%"
          maxSize="45%"
          collapsible
          onResize={(size) => setCommentsPanelOpen(size.asPercentage > 0)}
        >
          {comments}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
