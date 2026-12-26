import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sri Lanka Tour Packages & Categories",
  description:
    "Browse curated Sri Lanka tour package categories including beach holidays, wildlife safaris, cultural heritage, honeymoon tours, and day trips.",
  alternates: { canonical: "/packages" },
};

export default function PackagesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
