import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Barlow_Condensed, Yatra_One } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const body = Atkinson_Hyperlegible_Next({ variable: "--font-atkinson", subsets: ["latin"] });
const label = Barlow_Condensed({ variable: "--font-label-face", subsets: ["latin"], weight: "700" });
const sign = Yatra_One({ variable: "--font-sign-face", subsets: ["latin", "devanagari"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "HealthGuard: check a health ad", template: "%s | HealthGuard" },
  description: "Paste a health ad, screenshot or link in English, Hindi or Hinglish. See which claims regulators list as signs of fraud, and why.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${label.variable} ${sign.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-paper focus:p-3">Skip to content</a>
        <header className="no-print bg-chemist text-white">
          <div className="wide flex flex-wrap items-center justify-between gap-x-6">
            <Link href="/" className="py-3 font-sign text-xl sm:text-2xl text-label-yellow no-underline">HealthGuard</Link>
            <nav aria-label="Main" className="flex gap-4 sm:gap-6">
              <Link href="/" className="py-3 text-white">Check an ad</Link>
              <Link href="/how-it-works" className="py-3 text-white">How it works</Link>
            </nav>
          </div>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer>
          <div aria-hidden="true" className="kerb" />
          <div className="bg-road text-white">
          <p className="wide py-7 text-base">
            HealthGuard checks wording. It cannot test a product and does not give medical advice. Never stop or change a prescribed
            medicine because of an ad, or because of a result here.
          </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
