import type { Comment } from "@diff/core";
import { ChevronRight } from "lucide-react";
import { Button } from "../../components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../components/ui/collapsible";
import { CommentActionsDropdown } from "./comment-actions-dropdown";
import type { Props as CommentActionProps } from "./comment-actions-dropdown";

function formatAnchor(comment: Comment): string {
  if (comment.endLine != null && comment.endLine !== comment.line) {
    return `${comment.filePath}:${comment.line}-${comment.endLine}`;
  }

  return `${comment.filePath}:${comment.line}`;
}

interface Props extends CommentActionProps {
  comment: Comment;
}

export const CommentCard = ({ comment, handleDelete }: Props) => (
  <Collapsible className="border rounded-md" defaultOpen>
    <div className="flex items-center gap-1">
      <CollapsibleTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            className="aria-expanded:bg-transparent hover:bg-transparent"
          >
            <ChevronRight className="size-3.5 transition-transform group-data-panel-open/button:rotate-90" />
          </Button>
        }
      />
      <p className="text-xs text-muted-foreground">
        Comment on{" "}
        <strong className="text-foreground">{formatAnchor(comment)}</strong>
      </p>

      <div className="ml-auto">
        <CommentActionsDropdown handleDelete={handleDelete} />
      </div>
    </div>
    <CollapsibleContent className="p-2 border-t">
      <div className="min-w-0">
        <p className="whitespace-pre-wrap text-sm">{comment.body}</p>
      </div>
    </CollapsibleContent>
  </Collapsible>
);
