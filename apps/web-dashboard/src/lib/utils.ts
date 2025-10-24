import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Establish utility function to merge Tailwind CSS classes without conflicts.
 * Best for: Dynamic className composition with shadcn/ui components.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Establish route status color utility to support consistent color-coding.
 * Best for: Converting statusColor enum to Tailwind CSS classes.
 */
export function getRouteStatusColor(
  statusColor: 'GREEN' | 'YELLOW' | 'RED',
): string {
  switch (statusColor) {
    case 'GREEN':
      return 'bg-green-500 text-white';
    case 'YELLOW':
      return 'bg-yellow-500 text-black';
    case 'RED':
      return 'bg-red-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
}

/**
 * Establish performance tier badge utility to support visual tier identification.
 * Best for: Consistent driver performance tier display across dashboard.
 */
export function getPerformanceTierBadge(
  tier: 'TOP' | 'AVERAGE' | 'STRUGGLING',
): { label: string; className: string } {
  switch (tier) {
    case 'TOP':
      return { label: 'Top Performer', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' };
    case 'AVERAGE':
      return { label: 'Average', className: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200' };
    case 'STRUGGLING':
      return { label: 'Needs Support', className: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' };
  }
}

/**
 * Establish date formatting utility to support consistent date display.
 * Best for: Converting ISO dates to user-friendly format.
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Establish time formatting utility to support consistent time display.
 * Best for: Converting ISO timestamps to local time.
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Establish route completion percentage calculation.
 * Best for: Progress bars and completion metrics.
 */
export function calculateCompletion(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}
