import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SystemProvider } from "@/context/SystemContext";
import { SyncProvider } from "@/context/SyncContext";
import { Analytics } from "@vercel/analytics/react";
import { SETTINGS_BOOTSTRAP_SCRIPT } from "@/lib/settings";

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
  title: { default: "Puru Gupta", template: "%s · Puru Gupta" },
  description: "High-fidelity 1980s CRT hardware simulation portfolio.",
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
