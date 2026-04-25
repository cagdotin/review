import type { ReactNode } from "react";

type ReviewSectionProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ReviewSection({
  title,
  description,
  actions,
  children,
  className,
}: ReviewSectionProps) {
  return (
    <section className={className} data-slot="review-section">
      <header>
        <div>
          <h2>{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        {actions ? <div>{actions}</div> : null}
      </header>
      <div>{children}</div>
    </section>
  );
}
