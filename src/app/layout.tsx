import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LIGHT_EXPLORER_SEO } from "@/data/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Open Graph title without the "| ElectraSim" suffix of the full SEO title. */
const OG_TITLE = LIGHT_EXPLORER_SEO.title.replace(/\s*\|\s*ElectraSim$/, "");

/** Browser chrome color matches the parchment background. */
export const viewport: Viewport = {
  themeColor: "#f6efe0",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://electrasim.com"),
  title: LIGHT_EXPLORER_SEO.title,
  description: LIGHT_EXPLORER_SEO.description,
  keywords: LIGHT_EXPLORER_SEO.keywords,
  alternates: {
    canonical: LIGHT_EXPLORER_SEO.canonical,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: OG_TITLE,
    description: LIGHT_EXPLORER_SEO.description,
    url: LIGHT_EXPLORER_SEO.canonical,
    siteName: "ElectraSim",
    type: "website",
    images: [
      {
        url: LIGHT_EXPLORER_SEO.ogImage,
        width: 1200,
        height: 630,
        alt: LIGHT_EXPLORER_SEO.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: LIGHT_EXPLORER_SEO.title,
    description: LIGHT_EXPLORER_SEO.description,
    images: [LIGHT_EXPLORER_SEO.ogImage],
  },
  authors: [{ name: "ElectraSim" }],
  category: "Science",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
