import type { ReviewFileDescriptor, ReviewScope } from "@diff/core";

import { useDiffStore } from "@/store/diff-store";

import { ChangedFile } from "./file";
import { ChangesHeader } from "./header";

interface Props {
  files: ReviewFileDescriptor[];
  scope: ReviewScope;
}

export const Changes = ({ files, scope }: Props) => {
  const collapsedByPath = useDiffStore((state) => state.collapsedByPath);
  const collapsibleFiles = files.filter((file) => !file.isBinary);
  const allCollapsed =
    collapsibleFiles.length > 0 &&
    collapsibleFiles.every((file) => Boolean(collapsedByPath[file.path]));

  return (
    <div className="flex h-full flex-col">
      <ChangesHeader
        scope={scope}
        files={files}
        allCollapsed={allCollapsed}
      />

      <div className="flex h-full flex-col overflow-y-auto p-0">
        {files.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <h2 className="text-lg font-semibold">No changed files</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The selected scope does not currently contain reviewable files.
            </p>
          </div>
        )}

        {files.map((file) => (
          <ChangedFile key={file.path} file={file} />
        ))}
      </div>
    </div>
  );
};
