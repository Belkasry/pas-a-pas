import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Gabarito } from "next/font/google";
import "./globals.css";

const display = Gabarito({ variable: "--font-gabarito", subsets: ["latin"] });
const body = Atkinson_Hyperlegible_Next({ variable: "--font-atkinson", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pas à pas",
  description: "Des exercices guidés pour retrouver sa cheville, en douceur.",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Pas à pas", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efe8eb" },
    { media: "(prefers-color-scheme: dark)", color: "#1e1119" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
