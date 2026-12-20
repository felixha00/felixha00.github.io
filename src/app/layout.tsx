import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
// NOTE: the per-style entry point; `geist/font/pixel` declares all five styles, and Next preloads every one.
import { GeistPixelSquare } from "geist/font/pixel/square";
import { openGraphBase, pageTitle, siteDescription as description, siteName, siteOwner, siteUrl } from "@/lib/site";
import "./root.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// NOTE: the weight range keeps `wght` variable; a single value would make browsers fake bold.
// `opsz` (9–32) follows font-size through the default `font-optical-sizing: auto`, so don't
// set it in `font-variation-settings`: that would pin one cut at every size.
// Roundness is fixed at 0 in the file, which has no ROND axis. Rebuild it from `allo-font`'s full font:
// uvx --from fonttools --with brotli fonttools varLib.instancer AlloVariable.woff2 ROND=0 -o AlloVariableSharp.woff2
const allo = localFont({
  src: "./fonts/allo/AlloVariableSharp.woff2",
  variable: "--font-allo",
  weight: "100 900",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: pageTitle("%s"),
    default: siteName,
  },
  description,
  keywords: ['Felix Ha', 'portfolio', 'software engineer', 'designer', 'web development', 'UI design', 'hardware'],
  authors: [{ name: siteOwner, url: siteUrl }],
  creator: siteOwner,
  openGraph: {
    ...openGraphBase,
    url: siteUrl,
    title: siteName,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteName,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${allo.variable} ${GeistPixelSquare.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
