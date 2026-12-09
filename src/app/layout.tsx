import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Newsreader, Noto_Sans_Myanmar } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getServerLang } from "@/lib/i18n-server";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const notoMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-myanmar",
  display: "swap",
});

export const metadata: Metadata = {
  title: "QR Menu & Table Ordering",
  description:
    "Scan, order, and manage dining service seamlessly across Customer, Staff, and Owner portals.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialLang = await getServerLang();

  return (
    <html
      lang={initialLang}
      data-lang={initialLang}
      className={`${plusJakarta.variable} ${newsreader.variable} ${notoMyanmar.variable}`}
    >
      <body className="min-h-screen bg-[#FAFBF9] text-[#1D2422] antialiased">
        <LanguageProvider initialLang={initialLang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
