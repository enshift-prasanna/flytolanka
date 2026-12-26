"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-context";

export default function AdminRootPage() {
  const router = useRouter();
  const { user, isMainAdmin, isSubAdmin, authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/admin/login");
      return;
    }
    if (isSubAdmin) {
      router.replace("/admin/packages");
    } else if (isMainAdmin) {
      router.replace("/admin/bookings");
    }
  }, [authLoading, user, isMainAdmin, isSubAdmin, router]);

  return (
    <div className="py-20 text-center text-sm text-gray-500">
      Redirecting to your dashboard...
    </div>
  );
}
