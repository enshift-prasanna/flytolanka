import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

const BASE_URL = "https://flytolanka.com";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { id } = params;
  const fallbackCanonical = `/packages/category/${id}`;

  try {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const category = await prisma.category.findFirst({
      where: isObjectId ? { OR: [{ id }, { slug: id }] } : { slug: id },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        image: true,
      },
    });

    if (!category) {
      return {
        title: "Sri Lanka Tour Category",
        description: "Browse Sri Lanka tour packages by category with Fly To Lanka Tours.",
        alternates: { canonical: fallbackCanonical },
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
      alternates: { canonical: fallbackCanonical },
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
