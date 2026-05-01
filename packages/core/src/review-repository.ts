import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

import type { FileContents, FileDiffMetadata } from "@pierre/diffs";

import type { ReviewLaunchRequest } from "./contracts.js";
import {
  parseReviewFileDiff,
  summarizeReviewFileDiff,
  type ReviewFileVersions,
} from "./review-file-diff.js";
import type {
  ReviewFileDescriptor,
  ReviewFileStatus,
  ReviewSession,
} from "./review-session.js";

export interface RepositoryLoadRequest extends ReviewLaunchRequest {
  includeUntracked?: boolean;
}

export interface RepositorySnapshot {
  root: string;
  isGitRepository: boolean;
  defaultBranch?: string;
  hasHeadCommit: boolean;
}

export interface RepositoryFileContent {
  path: string;
  content: string;
}

export interface ReviewRepositoryLoader {
  readonly kind: "git";
  inspect(cwd: string): Promise<RepositorySnapshot>;
  loadSession(request: RepositoryLoadRequest): Promise<ReviewSession>;
  loadFile(path: string): Promise<RepositoryFileContent>;
}

interface StatusEntry {
  path: string;
  previousPath?: string;
  status: ReviewFileStatus;
}

const BINARY_PATCH_PLACEHOLDER =
  "Binary file diff is not available in the review window yet.";

export function createGitReviewRepositoryLoader(): ReviewRepositoryLoader {
  return {
    kind: "git",
    inspect,
    loadSession,
    loadFile,
  };
}

async function inspect(cwd: string): Promise<RepositorySnapshot> {
  const root = await runGitText(cwd, ["rev-parse", "--show-toplevel"], true);
  if (root.length === 0) {
    return {
      root: cwd,
      isGitRepository: false,
      hasHeadCommit: false,
    };
  }

  const currentBranch = await runGitText(root, ["branch", "--show-current"], true);
  const hasHeadCommit =
    (await runGitText(root, ["rev-parse", "--verify", "HEAD"], true)).length > 0;

  return {
    root,
    isGitRepository: true,
    defaultBranch: currentBranch || undefined,
    hasHeadCommit,
  };
}

async function loadSession(
  request: RepositoryLoadRequest,
): Promise<ReviewSession> {
  const snapshot = await inspect(request.cwd);
  if (!snapshot.isGitRepository) {
    throw new Error(`No git repository found for ${request.cwd}.`);
  }

  const sessionId = createSessionId(snapshot.root);
  const statusEntries = await loadTrackedChanges(
    snapshot.root,
    request.filePaths,
    request.includeUntracked ?? true,
  );
  const files = await Promise.all(
    statusEntries.map((entry) => hydrateStatusEntry(snapshot, entry, sessionId)),
  );

  return {
    id: sessionId,
    cwd: request.cwd,
    root: snapshot.root,
    scope: {
      kind: "working-tree",
      label: "Working tree",
      headRef: snapshot.defaultBranch,
    },
    files,
    createdAt: new Date().toISOString(),
  };
}

async function loadFile(path: string): Promise<RepositoryFileContent> {
  return {
    path,
    content: await readFile(path, "utf8"),
  };
}

async function loadTrackedChanges(
  root: string,
  requestedFilePaths: string[] | undefined,
  includeUntracked: boolean,
): Promise<StatusEntry[]> {
  const output = await runGitText(root, [
    "status",
    "--porcelain=v1",
    "--untracked-files=all",
  ]);
  const requested = normalizeRequestedPaths(root, requestedFilePaths);

  return output
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map(parseStatusLine)
    .filter((file): file is StatusEntry => file != null)
    .filter((file) => includeUntracked || file.status !== "untracked")
    .filter((file) => {
      if (requested == null || requested.size === 0) return true;
      return requested.has(file.path);
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

async function hydrateStatusEntry(
  snapshot: RepositorySnapshot,
  entry: StatusEntry,
  sessionId: string,
): Promise<ReviewFileDescriptor> {
  const patch = await loadPatchDescriptor(snapshot, entry, sessionId);

  return {
    path: entry.path,
    previousPath: entry.previousPath,
    status: entry.status,
    ...patch,
  };
}

async function loadPatchDescriptor(
  snapshot: RepositorySnapshot,
  entry: StatusEntry,
  sessionId: string,
): Promise<
  Pick<
    ReviewFileDescriptor,
    "additions" | "binaryMessage" | "fileDiff" | "isBinary" | "deletions" | "patch"
  >
> {
  const patch = await loadPatch(snapshot, entry);
  const normalizedPatch = patch || undefined;
  const isBinary = patchLooksBinary(patch);

  if (isBinary) {
    return {
      patch: normalizedPatch,
      isBinary: true,
      binaryMessage: BINARY_PATCH_PLACEHOLDER,
    };
  }

  const fileDiff = await loadParsedFileDiff(snapshot, entry, patch, sessionId);
  const { additions, deletions } = summarizeReviewFileDiff(fileDiff);

  return {
    patch: normalizedPatch,
    fileDiff,
    additions,
    deletions,
  };
}

async function loadParsedFileDiff(
  snapshot: RepositorySnapshot,
  entry: StatusEntry,
  patch: string,
  sessionId: string,
): Promise<FileDiffMetadata> {
  const { oldFile, newFile } = await loadFileVersions(snapshot, entry, sessionId);

  return parseReviewFileDiff({
    path: entry.path,
    patch,
    oldFile,
    newFile,
    cacheKey: createFileDiffCacheKey(sessionId, entry),
  });
}

async function loadFileVersions(
  snapshot: RepositorySnapshot,
  entry: StatusEntry,
  sessionId: string,
): Promise<ReviewFileVersions> {
  const previousPath = entry.previousPath ?? entry.path;
  const [oldContents, newContents] = await Promise.all([
    shouldLoadHeadVersion(entry.status)
      ? loadHeadFileContent(snapshot.root, previousPath)
      : Promise.resolve(""),
    shouldLoadWorkingTreeVersion(entry.status)
      ? loadWorkingTreeFileContent(snapshot.root, entry.path)
      : Promise.resolve(""),
  ]);

  return {
    oldFile: createFileContents(previousPath, oldContents, sessionId, "old"),
    newFile: createFileContents(entry.path, newContents, sessionId, "new"),
  };
}

function shouldLoadHeadVersion(status: ReviewFileStatus): boolean {
  return status !== "added" && status !== "untracked";
}

function shouldLoadWorkingTreeVersion(status: ReviewFileStatus): boolean {
  return status !== "deleted";
}

async function loadHeadFileContent(root: string, path: string): Promise<string> {
  return await runGitStdout(root, ["show", `HEAD:${path}`]);
}

async function loadWorkingTreeFileContent(
  root: string,
  path: string,
): Promise<string> {
  return await readFile(resolve(root, path), "utf8");
}

function createFileContents(
  path: string,
  contents: string,
  sessionId: string,
  side: "new" | "old",
): FileContents {
  return {
    name: path,
    contents,
    cacheKey: `${sessionId}:${side}:${path}`,
  };
}

function createFileDiffCacheKey(sessionId: string, entry: StatusEntry): string {
  if (entry.previousPath != null) {
    return `${sessionId}:${entry.previousPath}->${entry.path}`;
  }

  return `${sessionId}:${entry.path}`;
}

async function loadPatch(
  snapshot: RepositorySnapshot,
  entry: StatusEntry,
): Promise<string> {
  if (!snapshot.hasHeadCommit || entry.status === "untracked") {
    if (entry.status === "deleted") {
      return "";
    }

    return await loadUntrackedPatch(snapshot.root, entry.path);
  }

  const diffPaths =
    entry.status === "renamed" && entry.previousPath != null
      ? [entry.previousPath, entry.path]
      : [entry.path];

  return await runGitStdoutAllowExitCodes(snapshot.root, [
    "diff",
    "--no-ext-diff",
    "HEAD",
    "--find-renames",
    "--binary",
    "--",
    ...diffPaths,
  ]);
}

async function loadUntrackedPatch(
  root: string,
  path: string,
): Promise<string> {
  return await runGitStdoutAllowExitCodes(root, [
    "diff",
    "--no-ext-diff",
    "--no-index",
    "--binary",
    "--",
    "/dev/null",
    path,
  ]);
}

function patchLooksBinary(patch: string): boolean {
  return (
    patch.includes("\nGIT binary patch\n") ||
    patch.includes("\nBinary files ") ||
    patch.startsWith("GIT binary patch") ||
    patch.startsWith("Binary files ")
  );
}

function normalizeRequestedPaths(
  root: string,
  filePaths: string[] | undefined,
): Set<string> | undefined {
  if (filePaths == null || filePaths.length === 0) return undefined;

  return new Set(
    filePaths
      .map((filePath) => toRepositoryRelativePath(root, filePath))
      .filter((filePath): filePath is string => filePath != null),
  );
}

function toRepositoryRelativePath(root: string, filePath: string): string | null {
  const candidate = isAbsolute(filePath) ? relative(root, filePath) : filePath;
  const normalized = normalizePath(candidate);

  if (normalized.startsWith("../")) return null;
  return normalized;
}

function parseStatusLine(line: string): StatusEntry | null {
  const statusCode = line.slice(0, 2);
  const rawPath = line.slice(3).trim();

  if (rawPath.length === 0) return null;

  if (statusCode.startsWith("R")) {
    const [previousPath, nextPath] = rawPath.split(" -> ");

    return {
      path: normalizePath(nextPath ?? rawPath),
      previousPath: normalizePath(previousPath ?? rawPath),
      status: "renamed",
    };
  }

  return {
    path: normalizePath(rawPath),
    status: toReviewFileStatus(statusCode),
  };
}

function toReviewFileStatus(statusCode: string): ReviewFileStatus {
  if (statusCode.includes("?")) return "untracked";
  if (statusCode.includes("D")) return "deleted";
  if (statusCode.includes("A")) return "added";
  if (statusCode.includes("R")) return "renamed";
  return "modified";
}

function normalizePath(path: string): string {
  return path.replaceAll("\\", "/");
}

function createSessionId(root: string): string {
  return `session:${normalizePath(root)}:${Date.now()}`;
}

async function runGitText(
  cwd: string,
  args: string[],
  allowFailure = false,
): Promise<string> {
  const result = await runGit(cwd, args);

  if (result.code !== 0) {
    if (allowFailure) {
      return "";
    }

    throw new Error(result.stderr || result.stdout || `git ${args.join(" ")}`);
  }

  return result.stdout;
}

async function runGitStdoutAllowExitCodes(
  cwd: string,
  args: string[],
  allowedExitCodes: number[] = [0, 1],
): Promise<string> {
  const result = await runGitRaw(cwd, args);

  if (!allowedExitCodes.includes(result.code)) {
    throw new Error(
      result.stderr.trim() || result.stdout.trim() || `git ${args.join(" ")}`,
    );
  }

  return result.stdout;
}

async function runGitStdout(cwd: string, args: string[]): Promise<string> {
  const result = await runGitRaw(cwd, args);

  if (result.code !== 0) {
    throw new Error(
      result.stderr.trim() || result.stdout.trim() || `git ${args.join(" ")}`,
    );
  }

  return result.stdout;
}

async function runGit(
  cwd: string,
  args: string[],
): Promise<{ code: number; stdout: string; stderr: string }> {
  return await new Promise((resolvePromise, reject) => {
    execFile("git", args, { cwd }, (error, stdout, stderr) => {
      const code = error?.code;
      if (typeof code === "number") {
        resolvePromise({
          code,
          stdout: stdout.trimEnd(),
          stderr: stderr.trim(),
        });
        return;
      }

      if (error != null) {
        reject(new Error(stderr.trim() || stdout.trim() || error.message));
        return;
      }

      resolvePromise({ code: 0, stdout: stdout.trimEnd(), stderr: stderr.trim() });
    });
  });
}

async function runGitRaw(
  cwd: string,
  args: string[],
): Promise<{ code: number; stdout: string; stderr: string }> {
  return await new Promise((resolvePromise, reject) => {
    execFile("git", args, { cwd }, (error, stdout, stderr) => {
      const code = error?.code;
      if (typeof code === "number") {
        resolvePromise({
          code,
          stdout,
          stderr,
        });
        return;
      }

      if (error != null) {
        reject(new Error(stderr.trim() || stdout.trim() || error.message));
        return;
      }

      resolvePromise({ code: 0, stdout, stderr });
    });
  });
}
