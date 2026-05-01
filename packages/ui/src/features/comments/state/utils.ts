import type { Comment, ReviewCommentSide } from "@diff/core";
import type { SelectedLineRange } from "@pierre/diffs";
import type { CommentLineAnnotation, FileSelection } from "./types";

const DEFAULT_COMMENT_SIDE: ReviewCommentSide = "additions";

type CommentPoint = {
  line: number;
  side: ReviewCommentSide;
};

function resolveSelectionSide(
  side?: SelectedLineRange["side"],
): ReviewCommentSide {
  return side ?? DEFAULT_COMMENT_SIDE;
}

function getSideRank(side: ReviewCommentSide): number {
  return side === "deletions" ? 0 : 1;
}

function comparePoints(left: CommentPoint, right: CommentPoint): number {
  if (left.line !== right.line) {
    return left.line - right.line;
  }

  return getSideRank(left.side) - getSideRank(right.side);
}

function normalizeSelectionRange(range: SelectedLineRange): {
  start: CommentPoint;
  end: CommentPoint;
} {
  const start = {
    line: range.start,
    side: resolveSelectionSide(range.side),
  } satisfies CommentPoint;
  const end = {
    line: range.end,
    side: resolveSelectionSide(range.endSide ?? range.side),
  } satisfies CommentPoint;

  return comparePoints(start, end) <= 0
    ? { start, end }
    : { start: end, end: start };
}

function compareAnnotationLocations(
  left: Pick<CommentLineAnnotation, "lineNumber" | "side">,
  right: Pick<CommentLineAnnotation, "lineNumber" | "side">,
): number {
  if (left.lineNumber !== right.lineNumber) {
    return left.lineNumber - right.lineNumber;
  }

  return getSideRank(left.side) - getSideRank(right.side);
}

function generateId(prefix: string): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function buildComment(selection: FileSelection, body: string): Comment {
  const { start, end } = normalizeSelectionRange(selection.range);
  const hasRange = start.line !== end.line || start.side !== end.side;

  return {
    id: generateId("comment"),
    body,
    filePath: selection.path,
    line: start.line,
    side: start.side,
    ...(hasRange
      ? {
          endLine: end.line,
          ...(end.side !== start.side ? { endSide: end.side } : {}),
        }
      : {}),
    createdAt: new Date().toISOString(),
  };
}

export function getAnnotationsForFile(
  filePath: string,
  comments: Comment[],
  selection: FileSelection | null,
): CommentLineAnnotation[] {
  const annotations = comments
    .filter((comment) => comment.filePath === filePath)
    .map<CommentLineAnnotation>((comment) => ({
      side: comment.side,
      lineNumber: comment.line,
      metadata: {
        type: "comment",
        commentId: comment.id,
      },
    }));

  if (selection?.path === filePath) {
    const { start } = normalizeSelectionRange(selection.range);

    annotations.push({
      side: start.side,
      lineNumber: start.line,
      metadata: {
        type: "composer",
      },
    });
  }

  return annotations.sort(compareAnnotationLocations);
}

function formatCommentAnchor(comment: Comment): string {
  const start = `${comment.side}:${comment.line}`;
  const endLine = comment.endLine ?? comment.line;
  const endSide = comment.endSide ?? comment.side;

  if (endLine === comment.line && endSide === comment.side) {
    return `${comment.filePath}#${start}`;
  }

  return `${comment.filePath}#${start}-${endSide}:${endLine}`;
}

function sortComments(comments: Comment[]): Comment[] {
  return [...comments].sort((left, right) => {
    if (left.filePath !== right.filePath) {
      return left.filePath.localeCompare(right.filePath);
    }

    if (left.line !== right.line) {
      return left.line - right.line;
    }

    return left.createdAt.localeCompare(right.createdAt);
  });
}

export function formatCommentsForClipboard(comments: Comment[]): string {
  return sortComments(comments)
    .map((comment) => {
      const body = comment.body
        .split("\n")
        .map((line) => `  ${line}`)
        .join("\n");

      return `- ${formatCommentAnchor(comment)}\n${body}`;
    })
    .join("\n\n");
}
