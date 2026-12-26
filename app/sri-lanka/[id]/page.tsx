import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BlogPostClient from "./BlogPostClient";

export const dynamic = "force-dynamic";

export default async function BlogPostPage({
  params,
}: {
  params: { id: string };
}) {
  const id = params.id;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

  const post = await prisma.blog.findFirst({
    where: isObjectId ? { OR: [{ id }, { slug: id }] } : { slug: id },
  });

  if (!post) {
    notFound();
  }

  const allRecent = await prisma.blog.findMany({
    take: 6,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      image: true,
      createdAt: true,
    },
  });

  const recentBlogs = allRecent
    .filter((b) => b.id !== post.id && b.slug !== post.slug)
    .slice(0, 4);

  return (
    <BlogPostClient
      initialPost={JSON.parse(JSON.stringify(post))}
      initialRecentBlogs={JSON.parse(JSON.stringify(recentBlogs))}
    />
  );
}
