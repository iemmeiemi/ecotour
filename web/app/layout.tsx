import type { Metadata } from "next";
import { Source_Serif_4, Work_Sans } from "next/font/google";
import { SiteChrome } from "@/app/pages/navigation/site-chrome";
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
      <body className="flex min-h-full flex-col bg-cream text-ink" suppressHydrationWarning>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
