import type { ReviewLaunchRequest } from "./contracts.js";
import type { ReviewSession } from "./review-session.js";

export interface RepositoryLoadRequest extends ReviewLaunchRequest {
  includeUntracked?: boolean;
}

export interface RepositorySnapshot {
  root: string;
  isGitRepository: boolean;
  defaultBranch?: string;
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
