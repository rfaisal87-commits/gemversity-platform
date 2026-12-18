import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://gemversity.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Gemversity | Global Gems & Jewellery Learning Ecosystem", template: "%s | Gemversity" },
  description: "Learn about diamonds, gemstones, gold and jewellery. Explore structured industry education, gemological knowledge and professional resources.",
  applicationName: "Gemversity",
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: siteUrl, siteName: "Gemversity", title: "Gemversity | Global Gems & Jewellery Learning Ecosystem", description: "Learn about diamonds, gemstones, gold and jewellery through structured education and industry knowledge.", locale: "en_US" },
  twitter: { card: "summary_large_image", title: "Gemversity | Global Gems & Jewellery Learning Ecosystem", description: "Structured education and trusted knowledge for the global gems and jewellery industry." },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (<html lang="en"><body>{children}</body></html>);
}
