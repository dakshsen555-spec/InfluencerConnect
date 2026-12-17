import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'InfluencerConnect — Micro-Influencer Marketplace for Startups',
  description: 'Connect small businesses and startups with local micro and nano-influencers.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-neutral-950 text-neutral-100 antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
