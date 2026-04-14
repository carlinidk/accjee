import { Inter, Inter_Tight } from "next/font/google";

import CustomCursor from "@/components/custom-cursor";
import SmoothScrollProvider from "@/components/smooth-scroll-provider";

import "./globals.css";

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap"
});

const displayFont = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

export const metadata = {
  metadataBase: new URL("https://acjeeentertainment.com"),
  title: {
    default: "ACJEE Entertainment",
    template: "%s | ACJEE Entertainment"
  },
  description:
    "ACJEE Entertainment creates films, ad campaigns, and VFX-led visual storytelling.",
  keywords: [
    "film production",
    "ad film production",
    "vfx studio",
    "cinematic storytelling",
    "ACJEE Entertainment"
  ],
  openGraph: {
    type: "website",
    title: "ACJEE Entertainment",
    description: "Films, ads, and VFX storytelling.",
    images: [{ url: "/brand/acjee-logo-source.png", width: 1200, height: 630 }]
  },
  twitter: {
    card: "summary_large_image",
    title: "ACJEE Entertainment",
    description: "Films, ads, and VFX storytelling.",
    images: ["/brand/acjee-logo-source.png"]
  },
  icons: {
    icon: "/assets/images/logo/favicon.ico"
  }
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-[var(--color-bg)] text-[var(--color-text)] antialiased">
        <SmoothScrollProvider>
          <CustomCursor />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
