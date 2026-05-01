import type { ReactNode } from "react";
import type { Comment } from "@diff/core";

import { ChangesStoreProvider } from "@/features/changes";
import { CommentProvider } from "@/features/comments";
import { ReviewSessionStoreProvider } from "@/features/review-session";

interface Props {
  children: ReactNode;
  defaultActivePath?: string | null;
  initialComments?: Comment[];
  sessionId: string;
}

export function ReviewProviders({
  children,
  defaultActivePath,
  initialComments,
  sessionId,
}: Props) {
  return (
    <ReviewSessionStoreProvider
      scopeKey={`review-session:${sessionId}`}
      activePath={defaultActivePath}
    >
      <ChangesStoreProvider scopeKey={`changes:${sessionId}`}>
        <CommentProvider
          scopeKey={`comments:${sessionId}`}
          comments={initialComments}
        >
          {children}
        </CommentProvider>
      </ChangesStoreProvider>
    </ReviewSessionStoreProvider>
  );
}
