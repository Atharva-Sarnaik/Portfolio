import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: 'Atharva Sarnaik — AI & Data Science Developer',
  description: 'Portfolio of Atharva Sarnaik. Explore satellite anomaly detection, multimodal storytelling and browser automation projects.',
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: 'Atharva Sarnaik — AI & Data Science Developer',
    description: 'Explore satellite anomaly detection, multimodal storytelling and browser automation projects.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
