import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PIQQE | The Interior Design Industry Onboarding & Verification Platform',
  description: 'Verified onboarding, KYC verification, and portfolio platform for studios, designers, architects, contractors, and suppliers.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-ivory text-ink selection:bg-brass selection:text-white antialiased">
        {children}
      </body>
    </html>
  );
}
