import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

import type { ReviewLaunchRequest } from "./contracts.js";
import type {
  ReviewFileDescriptor,
  ReviewFileStatus,
  ReviewFileVersion,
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

const BINARY_FILE_PLACEHOLDER =
  "Binary file preview is not available in the review window yet.";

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

  const statusEntries = await loadTrackedChanges(
    snapshot.root,
    request.filePaths,
    request.includeUntracked ?? true,
  );
  const files = await Promise.all(
    statusEntries.map((entry) => hydrateStatusEntry(snapshot, entry)),
  );

  return {
    id: createSessionId(snapshot.root),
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
  const contents = await readWorkingTreeVersion(path);
  return {
    path,
    content: contents.content,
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
): Promise<ReviewFileDescriptor> {
  const oldPath = entry.previousPath ?? entry.path;
  const oldFile = await loadOldVersion(snapshot, entry.status, oldPath);
  const newFile = await loadNewVersion(snapshot.root, entry.status, entry.path);

  return {
    path: entry.path,
    previousPath: entry.previousPath,
    status: entry.status,
    oldFile,
    newFile,
  };
}

async function loadOldVersion(
  snapshot: RepositorySnapshot,
  status: ReviewFileStatus,
  path: string,
): Promise<ReviewFileVersion | undefined> {
  if (status === "added" || status === "untracked" || !snapshot.hasHeadCommit) {
    return undefined;
  }

  return await readHeadVersion(snapshot.root, path);
}

async function loadNewVersion(
  root: string,
  status: ReviewFileStatus,
  path: string,
): Promise<ReviewFileVersion | undefined> {
  if (status === "deleted") {
    return undefined;
  }

  return await readWorkingTreeVersion(resolve(root, path), path);
}

async function readHeadVersion(
  root: string,
  path: string,
): Promise<ReviewFileVersion | undefined> {
  const buffer = await runGitBuffer(root, ["show", `HEAD:${path}`], true);
  if (buffer.length === 0) {
    return undefined;
  }

  return createFileVersion(path, buffer);
}

async function readWorkingTreeVersion(
  absolutePath: string,
  path = absolutePath,
): Promise<ReviewFileVersion> {
  const buffer = await readFile(absolutePath);
  return createFileVersion(path, buffer);
}

function createFileVersion(path: string, buffer: Buffer): ReviewFileVersion {
  const isBinary = looksBinary(buffer);

  return {
    path: normalizePath(path),
    content: isBinary ? BINARY_FILE_PLACEHOLDER : buffer.toString("utf8"),
    isBinary,
  };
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

function looksBinary(buffer: Buffer): boolean {
  const sampleSize = Math.min(buffer.length, 8000);
  for (let index = 0; index < sampleSize; index += 1) {
    if (buffer[index] === 0) {
      return true;
    }
  }

  return false;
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
  return await new Promise((resolvePromise, reject) => {
    execFile("git", args, { cwd }, (error, stdout, stderr) => {
      if (error != null) {
        if (allowFailure) {
          resolvePromise("");
          return;
        }

        reject(new Error(stderr.trim() || stdout.trim() || error.message));
        return;
      }

      resolvePromise(stdout.trimEnd());
    });
  });
}

async function runGitBuffer(
  cwd: string,
  args: string[],
  allowFailure = false,
): Promise<Buffer> {
  return await new Promise((resolvePromise, reject) => {
    execFile(
      "git",
      args,
      { cwd, encoding: "buffer", maxBuffer: 16 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error != null) {
          if (allowFailure) {
            resolvePromise(Buffer.alloc(0));
            return;
          }

          const stderrText = coerceGitBufferText(stderr);
          const stdoutText = coerceGitBufferText(stdout);

          reject(new Error(stderrText || stdoutText || error.message));
          return;
        }

        resolvePromise(stdout instanceof Buffer ? stdout : Buffer.from(stdout));
      },
    );
  });
}

function coerceGitBufferText(value: Buffer | string): string {
  if (typeof value === "string") {
    return value.trim();
  }

  return Buffer.from(value).toString("utf8").trim();
}
