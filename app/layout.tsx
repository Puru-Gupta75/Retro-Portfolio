import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SystemProvider } from "@/context/SystemContext";
import { SyncProvider } from "@/context/SyncContext";
import { Analytics } from "@vercel/analytics/react";
import { SETTINGS_BOOTSTRAP_SCRIPT } from "@/lib/settings";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "700"],
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_NAME, description: SITE_DESCRIPTION, url: SITE_URL },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetBrainsMono.variable}`}
      // The settings script below adds data-* attributes before hydration.
      suppressHydrationWarning
    >
      <head>
        {/* Applies saved display settings before first paint (no effects flash). */}
        <script dangerouslySetInnerHTML={{ __html: SETTINGS_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="antialiased">
        <ErrorBoundary label="ROOT">
          <SystemProvider>
            <SyncProvider>
              <AppShell>
                {children}
              </AppShell>
            </SyncProvider>
          </SystemProvider>
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  );
}
