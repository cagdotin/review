import type { ReactNode } from "react";
import type { DiffLineAnnotation, SelectedLineRange } from "@pierre/diffs";

export type DiffAnnotationAdapter<TMetadata = unknown> = {
  lineAnnotations: DiffLineAnnotation<TMetadata>[];
  selectedLines: SelectedLineRange | null;
  onLineSelected: (range: SelectedLineRange | null) => void;
  renderAnnotation: (annotation: DiffLineAnnotation<TMetadata>) => ReactNode;
};

export type AnyDiffAnnotationAdapter = DiffAnnotationAdapter<unknown>;
export type UseDiffAnnotations = (filePath: string) => AnyDiffAnnotationAdapter;

export function createDiffAnnotationAdapter<TMetadata>(
  adapter: DiffAnnotationAdapter<TMetadata>,
): AnyDiffAnnotationAdapter {
  return adapter as unknown as AnyDiffAnnotationAdapter;
}

export function useEmptyDiffAnnotations(): AnyDiffAnnotationAdapter {
  return {
    lineAnnotations: [],
    selectedLines: null,
    onLineSelected: () => {},
    renderAnnotation: () => null,
  };
}
