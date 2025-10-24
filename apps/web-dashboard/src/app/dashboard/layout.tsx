import { ReactNode } from 'react';

/**
 * Establish dashboard layout to support consistent navigation and structure.
 * Best for: Persistent sidebar and header across all dashboard routes.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation will be added here */}
      <main>{children}</main>
    </div>
  );
}
