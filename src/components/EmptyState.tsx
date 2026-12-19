import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface-2 px-6 py-12 text-center"
    >
      <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-accent-soft text-amber-700 dark:text-amber-300">
        {icon}
      </div>
      <h3 className="text-lg">{title}</h3>
      {children && <div className="mt-2 max-w-md text-[15px] text-ink-2">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}
