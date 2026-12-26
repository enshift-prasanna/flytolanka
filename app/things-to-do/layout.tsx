import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Things to Do in Sri Lanka",
  description:
    "Explore the best activities, wildlife safaris, beaches, train rides, and cultural experiences across Sri Lanka.",
};

export default function ThingsToDoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
