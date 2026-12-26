import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Sri Lanka Tour Packages",
  description:
    "Search and filter all Sri Lanka tour packages by destination, activity, or interest with Fly To Lanka Tours.",
  alternates: { canonical: "/packages/search" },
};

export default function PackageSearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
