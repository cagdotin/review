import { Copy, EllipsisVertical, Pen, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";

export interface Props {
  handleDelete: () => void;
}

export const CommentActionsDropdown = ({ handleDelete }: Props) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      render={
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label="Open comment actions"
        >
          <EllipsisVertical className="size-3" />
        </Button>
      }
    />
    <DropdownMenuContent>
      <DropdownMenuItem disabled>
        <Copy className="size-3" />
        Copy
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem disabled>
        <Pen className="size-3" />
        Edit
      </DropdownMenuItem>
      <DropdownMenuItem onClick={handleDelete} variant="destructive">
        <Trash2 className="size-3" />
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
