import { memo, useMemo, type CSSProperties } from "react";
import type { ReviewFileDescriptor, ReviewScope } from "@diff/core";

import { useCommentDiffAnnotations } from "@/features/comments";

import { ChangesAnnotationsProvider } from "./annotations/provider";
import { ChangedFile } from "./file";
import { ChangesHeader } from "./header";
import { useChangesStore } from "./state/store";

export {
  ChangesAnnotationsProvider,
  useDiffAnnotationsForFile,
} from "./annotations/provider";
export {
  createDiffAnnotationAdapter,
  useEmptyDiffAnnotations,
} from "./annotations/types";
export type {
  AnyDiffAnnotationAdapter,
  DiffAnnotationAdapter,
  UseDiffAnnotations,
} from "./annotations/types";
export { ChangesStoreProvider, useChangesStore } from "./state/store";
export { useViewedByPath, useViewedForPath } from "./state/selectors";

interface Props {
  files: ReviewFileDescriptor[];
  scope: ReviewScope;
}

const FILE_RENDERING_STYLE = {
  contentVisibility: "auto",
  containIntrinsicSize: "720px",
} satisfies CSSProperties;

export const Changes = memo(function Changes(props: Props) {
  return (
    <ChangesAnnotationsProvider useDiffAnnotations={useCommentDiffAnnotations}>
      <ChangesView {...props} />
    </ChangesAnnotationsProvider>
  );
});

const ChangesView = memo(function ChangesView({ files, scope }: Props) {
  const collapsedByPath = useChangesStore((state) => state.collapsedByPath);
  const collapsibleFiles = useMemo(
    () => files.filter((file) => !file.isBinary),
    [files],
  );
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
          <div key={file.path} style={FILE_RENDERING_STYLE}>
            <ChangedFile file={file} />
          </div>
        ))}
      </div>
    </div>
  );
});
