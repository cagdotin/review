import { memo, useCallback, useMemo } from "react";
import { useTheme } from "@/components/theme-provider";
import type { ReviewFileDescriptor } from "@diff/core";
import { FileDiff, Virtualizer } from "@pierre/diffs/react";

import { CollapseButton } from "@/components/collapse-button";

import type { AnyDiffAnnotationAdapter } from "../annotations/types";
import { ToggleViewedButton } from "./toggle-viewed-button";

const DIFF_OPTIONS = {
  diffIndicators: "bars",
  expandUnchanged: false,
  collapsedContextThreshold: 3,
  expansionLineCount: 10,
  hunkSeparators: "line-info",
  lineDiffType: "word-alt",
  overflow: "scroll",
  //   theme: "pierre-light",
  //   themeType: "light",
} as const;

const DIFF_STYLE = { minHeight: "100%" } as const;

const HEADER_CSS = `
  [data-diffs-header='default'] {
    position: sticky;
    top: 0;
    z-index: 8;
    background-color: color-mix(in lab, var(--diffs-bg) 92%, transparent);
    backdrop-filter: blur(12px);
    box-shadow: inset 0 -1px color-mix(in lab, currentColor 12%, transparent);
  }
`;

interface Props {
  file: ReviewFileDescriptor;
  collapsed: boolean;
  diffStyle: "split" | "unified";
  viewed: boolean;
  diffAnnotations: AnyDiffAnnotationAdapter;
  onToggleCollapsed(): void;
  onToggleViewed(): void;
}

export const FileDiffView = memo(function FileDiffView({
  file,
  collapsed,
  diffStyle,
  viewed,
  diffAnnotations,
  onToggleCollapsed,
  onToggleViewed,
}: Props) {
  const { resolvedTheme } = useTheme();

  const options = useMemo(
    () => ({
      ...DIFF_OPTIONS,
      collapsed,
      diffStyle,
      themeType: resolvedTheme,
      unsafeCSS: HEADER_CSS,
      enableLineSelection: true,
      onLineSelected: diffAnnotations.onLineSelected,
    }),
    [
      collapsed,
      diffAnnotations.onLineSelected,
      diffStyle,
      resolvedTheme,
    ],
  );

  const renderHeaderPrefix = useCallback(
    () => (
      <CollapseButton
        collapsed={collapsed}
        toggleCollapsed={onToggleCollapsed}
      />
    ),
    [collapsed, onToggleCollapsed],
  );

  const renderHeaderMetadata = useCallback(
    () => <ToggleViewedButton viewed={viewed} toggleViewed={onToggleViewed} />,
    [onToggleViewed, viewed],
  );

  const fileDiff = file.fileDiff;

  if (fileDiff == null) {
    throw new Error(`Expected a parsed diff for ${file.path}.`);
  }

  return (
    <Virtualizer>
      <FileDiff<unknown>
        fileDiff={fileDiff}
        className="font-mono"
        style={DIFF_STYLE}
        lineAnnotations={diffAnnotations.lineAnnotations}
        options={options}
        selectedLines={diffAnnotations.selectedLines}
        renderAnnotation={diffAnnotations.renderAnnotation}
        renderHeaderPrefix={renderHeaderPrefix}
        renderHeaderMetadata={renderHeaderMetadata}
      />
    </Virtualizer>
  );
});
