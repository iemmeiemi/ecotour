import type { Metadata } from "next";
import { HomeView } from "@/app/pages/home/home-view";

export const metadata: Metadata = {
  title: "Discover",
};

export default function HomePage() {
  return <HomeView />;
}
