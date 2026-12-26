import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isPackageApproved } from "@/lib/admin-auth";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  try {
    const categories = await prisma.category.findMany({
      include: { packages: true },
    });
    const category = categories.find((c: any) => c.id === id || c.slug === id);
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json({
      ...category,
      packages: (category.packages || []).filter((pkg: any) => isPackageApproved(pkg)),
    });
  } catch (error: any) {
    console.error("Error fetching category:", error);
    return NextResponse.json({ error: error?.message || "Error fetching category" }, { status: 500 });
  }
}
