import type { ReviewBootstrapPayload } from "@diff/core";

import { ReviewProviders } from "./app/review-providers";
import { ReviewShell } from "./app/review-shell";

type Props = {
  payload: ReviewBootstrapPayload;
  onClose?: () => void;
};

export function App({ payload, onClose }: Props) {
  const files = payload.session.files;
  const initialComments = payload.initialState?.comments ?? [];

  return (
    <ReviewProviders
      sessionId={payload.session.id}
      defaultActivePath={files[0]?.path ?? null}
      initialComments={initialComments}
    >
      <ReviewShell
        files={files}
        initialCommentsPanelOpen={initialComments.length > 0}
        scope={payload.session.scope}
        onClose={onClose}
      />
    </ReviewProviders>
  );
}
