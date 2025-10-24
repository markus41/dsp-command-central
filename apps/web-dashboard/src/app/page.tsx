import { redirect } from 'next/navigation';

/**
 * Establish root page to redirect to dashboard.
 * Best for: Automatic navigation to main application interface.
 */
export default function HomePage() {
  redirect('/dashboard');
}
