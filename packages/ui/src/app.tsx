import { RefObject, useEffect, useRef } from "react";
import type {
  ReviewBootstrapPayload,
  ReviewFileDescriptor,
  ReviewScope,
} from "@diff/core";
import {
  PanelImperativeHandle,
  useDefaultLayout,
  usePanelRef,
} from "react-resizable-panels";

import { Changes } from "./features/changes";
import { AppHeader } from "./components/app-header";
import { CommentsPanel } from "./features/comments/panel";
import { CommentProvider } from "./features/comments/state/provider";
import { FileTree } from "./features/file-tree";
import { TooltipProvider } from "./components/ui/tooltip";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "./lib/utils";
import { useResizingPanels } from "./lib/hooks/use-resizing";
import { DiffStoreProvider } from "./store/diff-store";
import { LayoutStoreProvider, useLayoutStore } from "./store/layout-store";

type Props = {
  payload: ReviewBootstrapPayload;
  onClose?: () => void;
};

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

export function App({ payload, onClose }: Props) {
  const files = payload.session.files;
  const initialComments = payload.initialState?.comments ?? [];

  return (
    <LayoutStoreProvider
      key={`layout:${payload.session.id}`}
      defaultSelectedPath={files[0]?.path ?? null}
      defaultFileTreeOpen={files.length > 0}
      defaultCommentsPanelOpen={initialComments.length > 0}
    >
      <DiffStoreProvider key={`diff:${payload.session.id}`}>
        <CommentProvider
          key={`comments:${payload.session.id}`}
          comments={initialComments}
        >
          <ReviewAppShell
            files={files}
            scope={payload.session.scope}
            onClose={onClose}
          />
        </CommentProvider>
      </DiffStoreProvider>
    </LayoutStoreProvider>
  );
}

const createPanelToggle =
  (
    ref: RefObject<PanelImperativeHandle | null>,
    setOpen: (state: boolean) => void,
  ) =>
  () => {
    const panel = ref.current;
    if (!panel) return;

    if (panel.isCollapsed()) {
      panel.expand();
      setOpen(true);
      return;
    }

    panel.collapse();
    setOpen(false);
  };

interface ReviewAppShellProps {
  files: ReviewFileDescriptor[];
  scope: ReviewScope;
  onClose?: () => void;
}

function ReviewAppShell({ files, scope, onClose }: ReviewAppShellProps) {
  const fileTreeOpen = useLayoutStore((state) => state.fileTreeOpen);
  const setFileTreeOpen = useLayoutStore((state) => state.setFileTreeOpen);
  const setCommentsPanelOpen = useLayoutStore(
    (state) => state.setCommentsPanelOpen,
  );
  const hasChanges = files.length > 0;

  const fileTreeRef = usePanelRef();
  const commentsPanelRef = usePanelRef();

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "review-layout",
    panelIds: ["file-tree-panel", "changes-panel", "comments-panel"],
    storage: safeLayoutStorage,
  });

  const handleFileTreeToggle = createPanelToggle(fileTreeRef, setFileTreeOpen);

  const toggleFileTree = () => {
    if (!hasChanges) return;
    handleFileTreeToggle();
  };

  const toggleCommentsPanel = createPanelToggle(
    commentsPanelRef,
    setCommentsPanelOpen,
  );

  const toggleFileTreeRef = useRef(toggleFileTree);
  toggleFileTreeRef.current = toggleFileTree;

  // SHORTCUTS
  useEffect(() => {
    const shortcuts = new Map<string, () => void>([
      ["meta+b", () => toggleFileTreeRef.current()],
      ["ctrl+b", () => toggleFileTreeRef.current()],
    ]);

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

      if (!modifier) return;

      const shortcut = shortcuts.get(`${modifier}+${event.key.toLowerCase()}`);

      if (!shortcut) return;

      event.preventDefault();
      shortcut();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const { set_resizing } = useResizingPanels();

  useEffect(() => {
    const panel = fileTreeRef.current;

    if (panel == null || !hasChanges) {
      return;
    }

    if (fileTreeOpen && panel.isCollapsed()) {
      panel.expand();
      return;
    }

    if (!fileTreeOpen && !panel.isCollapsed()) {
      panel.collapse();
    }
  }, [fileTreeOpen, fileTreeRef, hasChanges]);

  return (
    <TooltipProvider>
      <div className="flex h-screen flex-col overflow-hidden text-foreground">
        <AppHeader
          handleAppClose={onClose}
          fileCount={files.length}
          hasChanges={hasChanges}
          onToggleFileTree={toggleFileTree}
          onToggleCommentsPanel={toggleCommentsPanel}
        />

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
            defaultSize="25%"
            minSize="10%"
            maxSize="40%"
            collapsible
          >
            <FileTree files={files} />
          </ResizablePanel>

          <ResizableHandle onPointerDown={() => set_resizing(true)} />

          <ResizablePanel id="changs-panel" defaultSize="80%">
            <Changes scope={scope} files={files} />

            {/* 
              <ResizablePanelGroup
                onLayoutChanged={onCommentsLayoutChanged}
                direction="horizontal"
                className="h-full"
              >
                <ResizablePanel id="changes-panel" defaultSize="66%">
                  <Changes scope={scope} files={files} />
                </ResizablePanel>



              </ResizablePanelGroup>
               */}
          </ResizablePanel>

          <ResizableHandle onPointerDown={() => set_resizing(true)} />
          <ResizablePanel
            id="comments-panel"
            panelRef={commentsPanelRef}
            defaultSize="0%"
            minSize="20%"
            maxSize="45%"
            collapsible
          >
            <CommentsPanel />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </TooltipProvider>
  );
}
