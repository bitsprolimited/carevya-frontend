import type { Metadata } from "next";
import { Inter, Lato, Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "./providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const lato = Lato({
  variable: "--font-lato-family",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter-family",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

/** Cache route shells for 60s so returning visits can reuse the last render. */
export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    default: "CareVYA — Find trusted care, closer to home",
    template: "%s | CareVYA",
  },
  description:
    "CareVYA connects families with verified caregivers and care agencies in Nigeria — trust, dignity, and peace of mind.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${lato.variable} ${inter.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col font-sans"
      >
        <AppProviders>
          {/* Stable host so Next’s hidden metadata outlet isn’t mistaken for page UI */}
          <div className="flex min-h-full flex-1 flex-col">{children}</div>
        </AppProviders>
      </body>
    </html>
  );
}
