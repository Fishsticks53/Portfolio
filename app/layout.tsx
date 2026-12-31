import type { Metadata, Viewport } from "next";
import { Caveat, Figtree, Spectral } from "next/font/google";
import "./globals.css";
import "./sections.css";
import "./demos.css";
import { loadResume } from "@/lib/content";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat" });
const spectral = Spectral({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-spectral" });
const spectralSemiboldItalic = Spectral({ subsets: ["latin"], weight: "600", style: "italic", variable: "--font-spectral-semibold-italic" });

export function generateMetadata(): Metadata {
  const r = loadResume();
  return { title: `${r.name} · ${r.title}`, description: r.summary };
}
export const viewport: Viewport = { themeColor: "#0a0a14", colorScheme: "dark light", viewportFit: "cover" };

// Runs before first paint so a saved light theme does not flash dark.
const savedTheme = 'if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${caveat.variable} ${spectral.variable} ${spectralSemiboldItalic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: savedTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
