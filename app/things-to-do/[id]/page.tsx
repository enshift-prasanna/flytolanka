import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ThingsToDoPostClient from "./ThingsToDoPostClient";

export const dynamic = "force-dynamic";

export default async function ThingsToDoPostPage({
  params,
}: {
  params: { id: string };
}) {
  const id = params.id;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

  const post = await prisma.thingsToDo.findFirst({
    where: isObjectId ? { OR: [{ id }, { slug: id }] } : { slug: id },
  });

  if (!post) {
    notFound();
  }

  const allRecent = await prisma.thingsToDo.findMany({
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

  const recentThings = allRecent
    .filter((item) => item.id !== post.id && item.slug !== post.slug)
    .slice(0, 4);

  return (
    <ThingsToDoPostClient
      initialPost={JSON.parse(JSON.stringify(post))}
      initialRecentThings={JSON.parse(JSON.stringify(recentThings))}
    />
  );
}
