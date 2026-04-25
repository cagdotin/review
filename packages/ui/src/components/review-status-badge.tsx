import type { ReviewStatus } from "../types";

type ReviewStatusBadgeProps = {
  status: ReviewStatus;
  className?: string;
};

const LABELS: Record<ReviewStatus, string> = {
  idle: "Idle",
  loading: "Loading",
  ready: "Ready",
  error: "Error",
};

export function ReviewStatusBadge({
  status,
  className,
}: ReviewStatusBadgeProps) {
  return (
    <span className={className} data-slot="review-status-badge" data-status={status}>
      {LABELS[status]}
    </span>
  );
}
