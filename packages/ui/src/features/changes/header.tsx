import { memo, useMemo } from "react";
import type { ReviewFileDescriptor, ReviewScope } from "@diff/core";
import { ChevronsUpDown, Columns2, Rows2 } from "lucide-react";

import { useChangesStore } from "./state/store";
import { cn } from "@/lib/utils";

import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Separator } from "../../components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../components/ui/tooltip";

const FILE_STATUS_CLASSES: Record<string, string> = {
  modified: "bg-amber-100 text-amber-800 border-amber-200",
  added: "bg-green-100 text-green-800 border-green-200",
  untracked: "bg-teal-100 text-teal-800 border-teal-200",
  deleted: "bg-red-100 text-red-800 border-red-200",
  renamed: "bg-violet-100 text-violet-800 border-violet-200",
};

function summarizeStatuses(files: ReviewFileDescriptor[]) {
  const counts = new Map<ReviewFileDescriptor["status"], number>();

  for (const file of files) {
    counts.set(file.status, (counts.get(file.status) ?? 0) + 1);
  }

  return [...counts.entries()].sort((left, right) => right[1] - left[1]);
}

interface Props {
  files: ReviewFileDescriptor[];
  scope: ReviewScope;
  allCollapsed: boolean;
}

export const ChangesHeader = memo(function ChangesHeader({
  files,
  scope,
  allCollapsed,
}: Props) {
  const diffStyle = useChangesStore((state) => state.diffStyle);
  const setDiffStyle = useChangesStore((state) => state.setDiffStyle);
  const setCollapsedForPaths = useChangesStore(
    (state) => state.setCollapsedForPaths,
  );
  const split = diffStyle === "split";
  const collapsiblePaths = useMemo(
    () => files.filter((file) => !file.isBinary).map((file) => file.path),
    [files],
  );
  const statusSummary = useMemo(() => summarizeStatuses(files), [files]);

  return (
    <div className="flex items-center justify-between border-b p-1">
      <div className="flex items-center">
        <Button
          variant={allCollapsed ? "secondary" : "ghost"}
          size="icon-xs"
          aria-pressed={allCollapsed}
          aria-label={allCollapsed ? "Expand all diffs" : "Collapse all diffs"}
          onClick={() => setCollapsedForPaths(collapsiblePaths, !allCollapsed)}
        >
          <ChevronsUpDown className="size-3" />
        </Button>

        <Separator orientation="vertical" className="ml-1 mr-2 h-3" />

        <Tooltip>
          <TooltipTrigger
            aria-label={
              split
                ? "Switch to stacked diff view"
                : "Switch to side by side diff view"
            }
            onClick={() => setDiffStyle(split ? "unified" : "split")}
            render={<Button variant="ghost" size="icon-xs" />}
          >
            {split ? (
              <Columns2 className="size-3" />
            ) : (
              <Rows2 className="size-3" />
            )}
          </TooltipTrigger>
          <TooltipContent>{split ? "Side by side" : "Stacked"}</TooltipContent>
        </Tooltip>
      </div>

      <div className="flex items-center gap-1">
        {statusSummary.map(([status, count]) => (
          <Badge
            key={status}
            variant="outline"
            className={cn(FILE_STATUS_CLASSES[status])}
          >
            {count} {status}
          </Badge>
        ))}

        {scope.headRef && <Badge variant="secondary">{scope.headRef}</Badge>}
      </div>
    </div>
  );
});
