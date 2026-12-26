import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

const BASE_URL = "https://flytolanka.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const categories = await prisma.category.findMany();
    const category = categories.find((c) => c.id === id || c.slug === id);
    if (!category) {
      return {
        title: "Sri Lanka Tour Category",
        description: "Browse Sri Lanka tour packages by category with Fly To Lanka Tours.",
      };
    }

    const canonicalPath = `/packages/category/${category.slug || category.id}`;
    const description =
      category.description?.slice(0, 160) ||
      `Explore ${category.name} tour packages in Sri Lanka with Fly To Lanka Tours.`;

    return {
      title: `${category.name} - Sri Lanka Tour Packages`,
      description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        title: `${category.name} | Fly To Lanka Tours`,
        description,
        url: `${BASE_URL}${canonicalPath}`,
        images: category.image ? [{ url: category.image, alt: category.name }] : undefined,
      },
    };
  } catch {
    return {
      title: "Sri Lanka Tour Packages",
      description: "Browse curated Sri Lanka tour packages with Fly To Lanka Tours.",
    };
  }
}

export default function PackageCategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
