/** Shared FinSight AI page heading and optional action controls. */
import type { ReactNode } from "react";

export function PageHeader({ title, eyebrow = "Personal finance", children, className = "" }: {
  title: string; eyebrow?: ReactNode; children?: ReactNode; className?: string;
}) {
  return <header className={"review-head" + (className ? " " + className : "")}>
    <div><small>{eyebrow}</small><h1>{title}.</h1></div>
    {children}
  </header>;
}
