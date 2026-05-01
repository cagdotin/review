import { memo, useCallback, useMemo, useRef } from "react";
import type { KeyboardEvent } from "react";
import type { ReviewFileDescriptor } from "@diff/core";
import { Check } from "lucide-react";

import { useCommentCounts } from "@/features/comments/state/selectors";
import { useDiffStore } from "@/store/diff-store";
import { useLayoutStore } from "@/store/layout-store";
import { cn } from "@/lib/utils";

import { Badge } from "../../components/ui/badge";

interface Props {
  files: ReviewFileDescriptor[];
}

export const FileTree = memo(function FileTree({ files }: Props) {
  const commentCounts = useCommentCounts();
  const viewedByPath = useDiffStore((state) => state.viewedByPath);
  const selectedPath = useLayoutStore((state) => state.selectedPath);
  const setSelectedPath = useLayoutStore((state) => state.setSelectedPath);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activePath = useMemo(
    () => selectedPath ?? files[0]?.path ?? null,
    [files, selectedPath],
  );

  const focusPath = useCallback(
    (path: string) => {
      const item = itemRefs.current[path];

      if (!item) {
        return;
      }

      item.focus();
      setSelectedPath(path);
    },
    [setSelectedPath],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (files.length === 0) {
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        focusPath(files[Math.min(index + 1, files.length - 1)]!.path);
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        focusPath(files[Math.max(index - 1, 0)]!.path);
        return;
      }

      if (event.key === "Home") {
        event.preventDefault();
        focusPath(files[0]!.path);
        return;
      }

      if (event.key === "End") {
        event.preventDefault();
        focusPath(files[files.length - 1]!.path);
      }
    },
    [files, focusPath],
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div
        role="tree"
        aria-label="Changed files"
        className="flex h-full flex-col overflow-y-auto pb-4"
      >
        {files.map((file, index) => {
          const viewed = Boolean(viewedByPath[file.path]);
          const selected = activePath === file.path;

          return (
            <div key={file.path} role="none">
              <button
                ref={(node) => {
                  itemRefs.current[file.path] = node;
                }}
                type="button"
                role="treeitem"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setSelectedPath(file.path)}
                onFocus={() => setSelectedPath(file.path)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  "flex w-full items-center gap-2 border border-transparent p-0.5 px-1 text-left text-xs outline-none hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  viewed && "text-muted-foreground",
                  selected && "border-accent-foreground bg-accent",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{file.path}</span>
                {(commentCounts[file.path] ?? 0) > 0 && (
                  <Badge
                    variant="outline"
                    className="h-4 rounded-sm px-1 text-[0.65rem]"
                  >
                    {commentCounts[file.path] ?? 0}
                  </Badge>
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                    viewed
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-transparent bg-transparent text-transparent",
                  )}
                >
                  <Check className="size-3" />
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
});
