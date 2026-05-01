import { Button } from "../../components/ui/button";
import { Textarea } from "../../components/ui/textarea";
import { useState } from "react";
import { useCommentStore } from "./state/store";
import { buildComment } from "./state/utils";
import { FileSelection } from "./state/types";

function formatSelection(selection: FileSelection): string {
  const { path, range } = selection;
  const start = Math.min(range.start, range.end);
  const end = Math.max(range.start, range.end);

  if (start === end) {
    return `${path}:${start}`;
  }

  return `${path}:${start}-${end}`;
}

export function CommentComposer() {
  const [text, setText] = useState("");
  const { selection, createComment, setSelection } = useCommentStore();

  if (!selection) return;

  const handleSubmit = () => {
    if (text.trim().length === 0) return;

    const comment = buildComment(selection, text);
    createComment(comment);
  };

  return (
    <div className="border bg-background px-2 rounded-md">
      <div className="py-2">
        <h3 className="text-sm font-medium flex items-center gap-2 flex-wrap">
          Add comment on
          <small>{formatSelection(selection)}</small>
        </h3>
      </div>

      <Textarea
        onChange={(event) => setText(event.target.value)}
        placeholder="Leave a comment on the selected lines..."
      />

      <div className="mt-3 flex items-center justify-end gap-2 py-2">
        <Button variant="ghost" size="xs" onClick={() => setSelection(null)}>
          Cancel
        </Button>
        <Button
          variant="default"
          size="xs"
          onClick={handleSubmit}
          disabled={text.trim().length === 0}
        >
          Add Comment
        </Button>
      </div>
    </div>
  );
}
