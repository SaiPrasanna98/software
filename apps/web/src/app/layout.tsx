import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Software Company OS',
  description: 'Multi-agent platform that simulates a software company to build product blueprints',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
