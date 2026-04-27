import { useTheme } from "@/components/theme-provider";
import { ReviewFileDescriptor } from "@diff/core";
import { MultiFileDiff, Virtualizer } from "@pierre/diffs/react";

function to_diff_file(file: ReviewFileDescriptor, side: "old" | "new") {
  if (side === "old") {
    return {
      name: file.previousPath ?? file.path,
      contents: file.oldFile?.content ?? "",
    };
  }

  return {
    name: file.path,
    contents: file.newFile?.content ?? "",
  };
}

const DIFF_OPTIONS = {
  diffStyle: "split",
  diffIndicators: "bars",
  disableFileHeader: true,
  expandUnchanged: false,
  collapsedContextThreshold: 3,
  expansionLineCount: 10,
  hunkSeparators: "line-info",
  lineDiffType: "word-alt",
  overflow: "wrap",
  //   theme: "pierre-light",
  //   themeType: "light",
} as const;

interface Props {
  file: ReviewFileDescriptor;
}

export const FileDiffView = ({ file }: Props) => {
  const { resolvedTheme } = useTheme();
  return (
    <Virtualizer>
      <MultiFileDiff
        oldFile={to_diff_file(file, "old")}
        newFile={to_diff_file(file, "new")}
        disableWorkerPool
        className="font-mono"
        style={{ minHeight: "100%" }}
        options={{
          ...DIFF_OPTIONS,
          themeType: resolvedTheme,
        }}
      />
    </Virtualizer>
  );
};
