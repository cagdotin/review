import { memo, useCallback } from "react";
import type { ReviewFileDescriptor } from "@diff/core";

import { useDiffStore } from "@/store/diff-store";

import { BinaryFileView } from "./binary-view";
import { FileDiffView } from "./diff-view";

interface Props {
  file: ReviewFileDescriptor;
}

export const ChangedFile = memo(function ChangedFile({ file }: Props) {
  const collapsed = useDiffStore((state) =>
    Boolean(state.collapsedByPath[file.path]),
  );
  const viewed = useDiffStore((state) =>
    Boolean(state.viewedByPath[file.path]),
  );
  const diffStyle = useDiffStore((state) => state.diffStyle);
  const setCollapsed = useDiffStore((state) => state.setCollapsed);
  const setViewed = useDiffStore((state) => state.setViewed);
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
    />
  );
});
