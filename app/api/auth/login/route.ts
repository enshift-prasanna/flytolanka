import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getCookieOptions,
  verifyPassword,
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: "Username and password are required" },
        { status: 400 }
      );
    }

    // 1. Check Main Admin credentials from environment variables
    const adminUsername = process.env.ADMIN_USERNAME || "admin";
    const adminPassword = process.env.ADMIN_PASSWORD || "password";

    if (username === adminUsername && password === adminPassword) {
      const session = {
        id: "main-admin",
        username: adminUsername,
        displayName: "Main Admin",
        role: "MAIN_ADMIN" as const,
      };
      const token = createAdminSessionToken(session);
      const res = NextResponse.json({ success: true, user: session });
      res.cookies.set(ADMIN_COOKIE_NAME, token, getCookieOptions());
      return res;
    }

    // 2. Check Sub-Admin accounts in MongoDB
    const normalizedUsername = username.toLowerCase();
    const subAccount = await (prisma as any).adminAccount?.findUnique({
      where: { username: normalizedUsername },
    });

    if (subAccount && subAccount.isActive && verifyPassword(password, subAccount.passwordHash)) {
      const session = {
        id: subAccount.id,
        username: subAccount.username,
        displayName: subAccount.displayName || subAccount.username,
        role: "SUB_ADMIN" as const,
      };
      const token = createAdminSessionToken(session);
      const res = NextResponse.json({ success: true, user: session });
      res.cookies.set(ADMIN_COOKIE_NAME, token, getCookieOptions());
      return res;
    }

    if (subAccount && !subAccount.isActive) {
      return NextResponse.json(
        { success: false, message: "This account has been disabled by Main Admin" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Invalid credentials" },
      { status: 401 }
    );
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}
