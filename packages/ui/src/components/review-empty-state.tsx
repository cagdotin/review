import type { ReactNode } from "react";

type ReviewEmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

export function ReviewEmptyState({
  title,
  description,
  action,
  className,
}: ReviewEmptyStateProps) {
  return (
    <div className={className} data-slot="review-empty-state">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
