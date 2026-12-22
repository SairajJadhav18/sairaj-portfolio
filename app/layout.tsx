import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Jost (SIL Open Font License), bundled so builds never depend on a font CDN.
const jost = localFont({ src: "./fonts/jost-latin.woff2", weight: "100 900", variable: "--font-jost", display: "swap" });
const title = "Sairaj Jadhav | Software Developer";
const description = "Sairaj Jadhav — software developer and Applied Computer Science graduate from Dalhousie University, working across data, cloud and full-stack applications. Open to full-time roles.";

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Sairaj Jadhav" }],
  keywords: ["Sairaj Jadhav", "Software Developer", "Dalhousie University", "Data", "Cloud", "Full-stack", "Halifax"],
  openGraph: { title, description, type: "website", locale: "en_CA", images: [{ url: "/about-portrait.jpg", alt: "Sairaj Jadhav" }] },
  twitter: { card: "summary", title, description },
};
export const viewport: Viewport = { themeColor: "#101b24", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={jost.variable}><body>{children}</body></html>;
}
