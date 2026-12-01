import type { ReactNode } from "react";

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="state empty-state">
      <strong>{title}</strong>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="state error-state" role="alert">
      <strong>{title}</strong>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function SuccessState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="state success-state" role="status">
      <strong>{title}</strong>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="skeleton-page" aria-busy="true" aria-live="polite">
      <span className="sr-only">در حال بارگذاری اطلاعات عملیاتی</span>
      <div className="sk sk-title" />
      <div className="sk-line" />
      <div className="kpi-grid">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="sk sk-kpi" />
        ))}
      </div>
      <div className="split">
        <div className="sk sk-panel" />
        <div className="sk sk-panel" />
      </div>
    </div>
  );
}
