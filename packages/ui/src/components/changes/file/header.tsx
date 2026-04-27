import { ReviewFileDescriptor } from "@diff/core";
import { Button } from "../../ui/button";
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Square,
  SquareArrowOutUpRight,
} from "lucide-react";

import { Separator } from "../../ui/separator";
import { CollapsibleTrigger } from "@/components/ui/collapsible";

const CopyPathButton = ({ path }: { path: string }) => {
  const handle_copy = () => {
    console.log("TODO: copy path: ", path);
  };

  return (
    <Button variant="ghost" size="icon-xs" onClick={handle_copy} disabled>
      <Copy className="size-3" />
    </Button>
  );
};

interface Props {
  file: ReviewFileDescriptor;
  collapsed: boolean;
}

export const ChangedFileHeader = ({ file, collapsed }: Props) => (
  <div className="border p-1 rounded-md flex justify-between">
    <div className="flex gap-1">
      <CollapsibleTrigger
        render={
          <Button variant="ghost" size="icon-xs">
            {collapsed ? (
              <ChevronRight className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </Button>
        }
      />

      <div className="flex items-center gap-1">
        <p className="text-xs font-mono">{file.path}</p>
        <CopyPathButton path={file.path} />
      </div>
    </div>
    <div className="flex items-center">
      <Button variant="ghost" size="icon-xs" disabled>
        <SquareArrowOutUpRight className="size-3" />
      </Button>

      <Separator orientation="vertical" className="h-4 mr-1 ml-0.5" />

      <Button variant="outline" size="xs" disabled>
        <Square className="size-3.5" /> viewed
      </Button>
    </div>
  </div>
);
