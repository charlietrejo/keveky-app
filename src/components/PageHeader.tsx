import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: { href: string; label: string };
  children?: ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
  children,
}: EmptyStateProps) {
  return (
    <div className="panel-flat flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-inset text-meta">
        <Icon size={24} strokeWidth={1.5} aria-hidden />
      </span>
      <h2 className="section-title text-title">{title}</h2>
      <p className="mt-2 max-w-sm text-copy leading-relaxed text-body">
        {body}
      </p>
      {action && (
        <Link href={action.href} className="btn btn-primary mt-6">
          {action.label}
        </Link>
      )}
      {children}
    </div>
  );
}

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="mb-4 flex flex-col gap-3 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="label-caps mb-1 hidden sm:block">{eyebrow}</p>
        )}
        <h1 className="hero-display">{title}</h1>
        {subtitle && (
          <p className="mt-2 max-w-2xl text-copy leading-relaxed text-body md:mt-2 md:text-subtitle">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
