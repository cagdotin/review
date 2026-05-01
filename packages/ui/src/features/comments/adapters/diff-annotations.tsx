import { useCallback, useMemo } from "react";
import type { DiffLineAnnotation, SelectedLineRange } from "@pierre/diffs";

import { CommentAnnotation } from "../annotation";
import {
  useCommentsForFile,
  useSelectionForFile,
} from "../state/selectors";
import { useCommentStore } from "../state/store";
import type { CommentAnnotationMetadata } from "../state/types";
import { getAnnotationsForFile } from "../state/utils";

export function useCommentDiffAnnotations(filePath: string) {
  const comments = useCommentsForFile(filePath);
  const selectedLines = useSelectionForFile(filePath);
  const setSelection = useCommentStore((state) => state.setSelection);

  const lineAnnotations = useMemo(
    () =>
      getAnnotationsForFile(
        filePath,
        comments,
        selectedLines ? { path: filePath, range: selectedLines } : null,
      ) as DiffLineAnnotation<unknown>[],
    [comments, filePath, selectedLines],
  );

  const onLineSelected = useCallback(
    (range: SelectedLineRange | null) => {
      if (!range) {
        setSelection(null);
        return;
      }

      setSelection({ path: filePath, range });
    },
    [filePath, setSelection],
  );

  const renderAnnotation = useCallback(
    (annotation: DiffLineAnnotation<unknown>) => (
      <CommentAnnotation
        annotation={annotation.metadata as CommentAnnotationMetadata}
      />
    ),
    [],
  );

  return {
    lineAnnotations,
    selectedLines,
    onLineSelected,
    renderAnnotation,
  };
}
