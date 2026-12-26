import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Barlow_Condensed } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const body = Atkinson_Hyperlegible_Next({ variable: "--font-atkinson", subsets: ["latin"] });
const label = Barlow_Condensed({ variable: "--font-label-face", subsets: ["latin"], weight: "700" });

export const metadata: Metadata = {
  title: { default: "HealthGuard: check a health ad", template: "%s | HealthGuard" },
  description: "Paste a health ad, screenshot or link. See which claims regulators list as signs of fraud, and why.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${label.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-paper focus:p-3">Skip to content</a>
        <header className="no-print border-b-2 border-ink">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-5">
            <Link href="/" className="py-3 text-xl font-bold text-ink no-underline">HealthGuard</Link>
            <nav aria-label="Main" className="flex gap-6">
              <Link href="/" className="py-3 text-ink">Check an ad</Link>
              <Link href="/how-it-works" className="py-3 text-ink">How it works</Link>
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:py-12">{children}</main>
        <footer className="border-t border-line bg-tray">
          <p className="mx-auto max-w-5xl px-5 py-6 text-base text-soft">
            HealthGuard checks wording. It cannot test a product and does not give medical advice. Never stop or change a prescribed
            medicine because of an ad, or because of a result here.
          </p>
        </footer>
      </body>
    </html>
  );
}
