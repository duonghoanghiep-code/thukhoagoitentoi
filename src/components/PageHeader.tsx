import type { ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  children,
  actions,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-sm text-amber-700 dark:text-amber-300">{eyebrow}</p>}
        <h1 className="text-[28px] sm:text-[34px]">{title}</h1>
        {children && <p className="mt-2 max-w-2xl text-ink-2">{children}</p>}
      </div>
      {actions}
    </header>
  );
}
