import { memo, useCallback } from "react";
import type { ReviewFileDescriptor } from "@diff/core";

import { useDiffAnnotationsForFile } from "../annotations/provider";
import { useChangesStore } from "../state/store";

import { BinaryFileView } from "./binary-view";
import { FileDiffView } from "./diff-view";

interface Props {
  file: ReviewFileDescriptor;
}

export const ChangedFile = memo(function ChangedFile({ file }: Props) {
  const collapsed = useChangesStore((state) =>
    Boolean(state.collapsedByPath[file.path]),
  );
  const viewed = useChangesStore((state) =>
    Boolean(state.viewedByPath[file.path]),
  );
  const diffStyle = useChangesStore((state) => state.diffStyle);
  const setCollapsed = useChangesStore((state) => state.setCollapsed);
  const setViewed = useChangesStore((state) => state.setViewed);
  const diffAnnotations = useDiffAnnotationsForFile(file.path);
  const binary = Boolean(file.isBinary);

  const toggleCollapsed = useCallback(() => {
    setCollapsed(file.path, !collapsed);
  }, [collapsed, file.path, setCollapsed]);

  const toggleViewed = useCallback(() => {
    setViewed(file.path, !viewed);
  }, [file.path, setViewed, viewed]);

  if (binary) {
    return <BinaryFileView file={file} />;
  }

  return (
    <FileDiffView
      file={file}
      collapsed={collapsed}
      diffStyle={diffStyle}
      viewed={viewed}
      onToggleCollapsed={toggleCollapsed}
      onToggleViewed={toggleViewed}
      diffAnnotations={diffAnnotations}
    />
  );
});
