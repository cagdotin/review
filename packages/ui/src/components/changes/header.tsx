import { ChevronsUpDown, Columns2, LucideX, Rows2 } from "lucide-react";
import { Button } from "../ui/button";
import { ReviewFileDescriptor, ReviewScope } from "@diff/core";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";
import { Separator } from "../ui/separator";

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
}

export const ChangesHeader = ({ files, scope }: Props) => {
  return (
    <div className="flex border-b p-1 items-center justify-between">
      <div className="flex items-center">
        <Button variant="ghost" size="icon-xs" disabled>
          <ChevronsUpDown className="size-3" />
        </Button>

        <Separator orientation="vertical" className="h-3 ml-1 mr-2" />

        <Button variant="ghost" size="icon-xs" disabled>
          <Rows2 className="size-3" />
        </Button>

        <Button variant="ghost" size="icon-xs" disabled>
          <Columns2 className="size-3" />
        </Button>
      </div>

      <div className="flex gap-1 items-center">
        {summarizeStatuses(files).map(([status, count]) => (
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
};
