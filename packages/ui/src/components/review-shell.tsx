import type { ReactNode } from "react";

import { ReviewStatusBadge } from "./review-status-badge";

type ReviewShellProps = {
  title: string;
  subtitle?: string;
  status?: "idle" | "loading" | "ready" | "error";
  toolbar?: ReactNode;
  sidebar?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ReviewShell({
  title,
  subtitle,
  status = "idle",
  toolbar,
  sidebar,
  footer,
  children,
  className,
}: ReviewShellProps) {
  return (
    <div className={className} data-slot="review-shell">
      <header data-slot="review-shell-header">
        <div>
          <div>
            <h1>{title}</h1>
            <ReviewStatusBadge status={status} />
          </div>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {toolbar ? <div data-slot="review-shell-toolbar">{toolbar}</div> : null}
      </header>

      <div data-slot="review-shell-body">
        {sidebar ? <aside data-slot="review-shell-sidebar">{sidebar}</aside> : null}
        <main data-slot="review-shell-content">{children}</main>
      </div>

      {footer ? <footer data-slot="review-shell-footer">{footer}</footer> : null}
    </div>
  );
}
