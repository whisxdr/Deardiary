import type { ReactNode } from 'react';
import { cn } from '@/utils';

export interface EmptyStateProps {
  title: string;
  description: string;
  /** Illustration component rendered above the copy. */
  illustration?: ReactNode;
  action?: ReactNode;
  className?: string;
  /**
   * Heading level for the title. Defaults to h2 because most empty states sit under a
   * page h1; a screen shown as the whole page (a missing entry) passes h1.
   */
  titleAs?: 'h1' | 'h2';
}

/** Illustrated empty placeholder used by the dashboard, calendar and stats pages. */
export function EmptyState({ title, description, illustration, action, className, titleAs = 'h2' }: EmptyStateProps) {
  const titleClass = 'font-display text-lg text-primary-700 dark:text-primary-100';
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-primary-300/70',
        'bg-primary-50/60 px-6 py-12 text-center dark:border-primary-700 dark:bg-primary-800/40',
        className,
      )}
    >
      {illustration ? <div className="max-w-full">{illustration}</div> : null}
      {/* h2 rather than h3: an empty dashboard is h1 then this, and a skipped level is a
          heading-order failure for screen readers. */}
      {titleAs === 'h1' ? (
        <h1 className={titleClass}>{title}</h1>
      ) : (
        <h2 className={titleClass}>{title}</h2>
      )}
      <p className="max-w-sm font-body text-sm text-primary-500 dark:text-primary-300">{description}</p>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
