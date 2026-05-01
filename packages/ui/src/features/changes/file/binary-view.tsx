import type { ReviewFileDescriptor } from "@diff/core";

interface Props {
  file: ReviewFileDescriptor;
}

export const BinaryFileView = ({ file }: Props) => (
  <div className="p-1">
    <div className="rounded-md border bg-background px-3 py-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-mono">{file.path}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {file.binaryMessage ?? "Binary file — preview unavailable."}
          </p>
        </div>

        <span className="shrink-0 rounded-md border px-1.5 py-0.5 text-[0.65rem] font-medium tracking-wide text-muted-foreground uppercase">
          Binary
        </span>
      </div>
    </div>
  </div>
);
