import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Clav Ops — Segment Tracker',
  description: 'Internal creative operations tool for tracking content segment ideas',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
