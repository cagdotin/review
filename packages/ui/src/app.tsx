import { useEffect, useRef, useState } from "react";
import { Changes } from "./components/changes";
import { FileTree } from "./components/file-tree";
import { useResizingPanels } from "./lib/hooks/use-resizing";
import { useDefaultLayout, usePanelRef } from "react-resizable-panels";
import { Button } from "./components/ui/button";
import { LucideX, MessageSquareText, Sidebar } from "lucide-react";
import { SettingsDropdown } from "./components/settings-dropdown";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import type { ReviewBootstrapPayload } from "@diff/core";

type Props = {
  payload: ReviewBootstrapPayload;
  onClose?: () => void;
};

export function App({ payload, onClose }: Props) {
  const files = payload.session.files;
  const initialPath = files[0]?.path ?? null;
  const fileTreeRef = usePanelRef();

  // TODO: save file tree lyout somewhere on the settings or something...
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "review-layout",
    panelIds: ["file-tree-panel", "changed-files-panel"],
  });

  const toggleFileTree = () => {
    const panel = fileTreeRef.current;

    if (!panel) return;

    if (panel.isCollapsed()) {
      panel.expand();
      return;
    }

    panel.collapse();
  };

  const toggleFileTreeRef = useRef(toggleFileTree);
  toggleFileTreeRef.current = toggleFileTree;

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

  const [selectedPath, setSelectedPath] = useState<string | null>(initialPath);
  const { set_resizing } = useResizingPanels();

  return (
    <div className="flex h-screen flex-col overflow-hidden text-foreground">
      <div className="p-1 flex border-b justify-between">
        <div className="flex gap-1 items-center">
          <Button variant="ghost" size="icon-xs" onClick={toggleFileTree}>
            <Sidebar className="size-3.5" />
          </Button>
          <span className="text-[0.75rem]">{files.length} changes</span>
        </div>
        <div className="flex">
          <Button variant="ghost" size="xs" disabled>
            <MessageSquareText className="size-3.5" />
          </Button>
          <SettingsDropdown />
          <Button variant="ghost" size="icon-xs" onClick={onClose ?? undefined}>
            <LucideX className="size-3" />
          </Button>
        </div>
      </div>
      <ResizablePanelGroup
        defaultLayout={defaultLayout}
        onLayoutChanged={onLayoutChanged}
        direction="horizontal"
        className="flex-1"
      >
        <ResizablePanel
          id="file-tree-panel"
          panelRef={fileTreeRef}
          defaultSize="25%"
          minSize="10%"
          maxSize="40%"
          collapsible
        >
          <FileTree
            selected={selectedPath}
            handleSelect={setSelectedPath}
            files={files}
          />
        </ResizablePanel>

        <ResizableHandle onPointerDown={() => set_resizing(true)} />

        <ResizablePanel id="changed-files-panel" defaultSize="80%">
          <Changes scope={payload.session.scope} files={files} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
