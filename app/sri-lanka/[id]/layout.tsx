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
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const post = await prisma.blog.findFirst({
      where: isObjectId ? { OR: [{ id }, { slug: id }] } : { slug: id },
    });
    if (!post) {
      return {
        title: "Sri Lanka Travel Blog",
        description: "Travel guides, tips, and destination highlights across Sri Lanka.",
      };
    }

    const canonicalPath = `/sri-lanka/${post.slug || post.id}`;
    const description =
      post.excerpt?.slice(0, 160) || `Read ${post.title} on Fly To Lanka Tours.`;

    return {
      title: post.title,
      description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        title: post.title,
        description,
        url: `${BASE_URL}${canonicalPath}`,
        type: "article",
        images: post.image ? [{ url: post.image, alt: post.title }] : undefined,
      },
    };
  } catch {
    return {
      title: "Sri Lanka Travel Blog",
      description: "Travel guides and destination articles for Sri Lanka.",
    };
  }
}

export default function SriLankaBlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
