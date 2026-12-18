import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gemversity — The Global Gems & Jewellery Ecosystem",
  description:
    "Learn the industry, develop professional skills and connect with the global gems and jewellery community.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
