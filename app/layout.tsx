import type { Metadata } from "next";
import { Open_Sans, Roboto_Slab, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { APP_NAME, APP_TAGLINE } from "@/lib/branding";
import LiveChat from "@/components/ui/live-chat";
import PageTransition from "@/components/PageTransition";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: '--font-open-sans'
});

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  variable: '--font-roboto-slab'
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: '--font-space-grotesk'
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_TAGLINE,
};

import { Providers } from "@/components/Providers";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${openSans.variable} ${robotoSlab.variable} ${spaceGrotesk.variable} font-sans text-white antialiased bg-qt-bg bg-[radial-gradient(1200px_circle_at_20%_10%,rgba(255,209,102,0.18),transparent_55%),radial-gradient(900px_circle_at_80%_0%,rgba(255,255,255,0.10),transparent_50%),linear-gradient(180deg,#0B1735_0%,#060C1D_100%)]`}
      >
        <div className="app-ambient-bg" aria-hidden />
        <Providers>
          <div className="relative z-[1] isolate min-h-screen">
            <PageTransition>{children}</PageTransition>
            <LiveChat />
          </div>
        </Providers>
      </body>
    </html>
  );
}
