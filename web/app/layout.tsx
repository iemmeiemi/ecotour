import type { Metadata } from "next";
import { Source_Serif_4, Work_Sans } from "next/font/google";
import { SiteFooter } from "@/app/pages/navigation/site-footer";
import { Header } from "@/app/pages/navigation/header";
import "./globals.css";

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin", "vietnamese"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "vietnamese"],
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  title: {
    default: "EcoTour",
    template: "%s · EcoTour",
  },
  description: "Traveler web for EcoTour Alpha — community development through tourism.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      translate="no"
      suppressHydrationWarning
      className={`${workSans.variable} ${sourceSerif.variable} notranslate h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream pb-20 pt-20 text-ink md:pb-0" suppressHydrationWarning>
        <Header />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
