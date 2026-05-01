import {
  processFile,
  type FileContents,
  type FileDiffMetadata,
} from "@pierre/diffs";

export interface ReviewFileVersions {
  oldFile: FileContents;
  newFile: FileContents;
}

interface ParseReviewFileDiffOptions extends ReviewFileVersions {
  path: string;
  patch: string;
  cacheKey: string;
}

export function parseReviewFileDiff({
  path,
  patch,
  oldFile,
  newFile,
  cacheKey,
}: ParseReviewFileDiffOptions): FileDiffMetadata {
  if (patch.trim().length === 0) {
    throw new Error(`Expected a non-empty patch for ${path}.`);
  }

  const fileDiff = processFile(patch, {
    cacheKey,
    isGitDiff: true,
    oldFile,
    newFile,
    throwOnError: true,
  });

  if (fileDiff == null) {
    throw new Error(`Failed to parse the git patch for ${path}.`);
  }

  return fileDiff;
}

export function summarizeReviewFileDiff(fileDiff: FileDiffMetadata): {
  additions: number;
  deletions: number;
} {
  return fileDiff.hunks.reduce(
    (summary, hunk) => ({
      additions: summary.additions + hunk.additionLines,
      deletions: summary.deletions + hunk.deletionLines,
    }),
    { additions: 0, deletions: 0 },
  );
}
