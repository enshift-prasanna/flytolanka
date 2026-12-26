import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "MAIN_ADMIN") {
    return NextResponse.json({ error: "Forbidden: Main Admin only" }, { status: 403 });
  }

  try {
    const { id, action } = await req.json();
    if (!id || !["APPROVE", "REJECT", "PENDING"].includes(action)) {
      return NextResponse.json({ error: "Invalid package ID or action" }, { status: 400 });
    }

    const status =
      action === "APPROVE"
        ? "APPROVED"
        : action === "REJECT"
          ? "REJECTED"
          : "PENDING";

    const updated = await (prisma.package as any).update({
      where: { id },
      data: {
        status,
        approvedAt: status === "APPROVED" ? new Date() : null,
      },
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    console.error("Error approving package:", err);
    return NextResponse.json({ error: err?.message || "Failed to update package status" }, { status: 500 });
  }
}
