import { ReviewFileDescriptor, ReviewScope } from "@diff/core";
import { ChangesHeader } from "./header";
import { ChangedFile } from "./file";

interface Props {
  files: ReviewFileDescriptor[];
  scope: ReviewScope;
}

export const Changes = ({ files, scope }: Props) => {
  return (
    <div className="h-full flex flex-col">
      <ChangesHeader scope={scope} files={files} />

      <div className="h-full overflow-y-auto flex flex-col gap-2 p-1">
        {files.length === 0 && (
          <div className="flex flex-col h-full items-center justify-center text-center">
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
