import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Footer, Header } from '../mission/App';
import '../mission/styles.css';

export const metadata: Metadata = {
  title: { default: 'HackNSUT ’27 | Mission Control', template: '%s | HackNSUT ’27' },
  description: 'IEEE NSUT’s 24-hour hackathon across TechWeek Days 4 and 5. Explore Mission Control, the timeline and registration status.',
  icons: { icon: '/mission/official-mark.png' },
};
export const viewport: Viewport = { themeColor: '#070916', colorScheme: 'dark' };

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return <html lang="en-IN"><body>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header /><main id="main" tabIndex={-1}>{children}</main><Footer />
  </body></html>;
}
