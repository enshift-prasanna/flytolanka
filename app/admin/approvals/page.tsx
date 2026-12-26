"use client";

import React, { useEffect, useState } from "react";
import { PendingApprovalsTab } from "@/components/admin/PendingApprovalsTab";

export default function AdminApprovalsPage() {
  const [packages, setPackages] = useState<any[]>([]);

  const fetchPackages = () => {
    fetch("/api/package?scope=admin&status=PENDING")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setPackages(data);
      });
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
      </div>
      <PendingApprovalsTab packages={packages} onRefresh={fetchPackages} />
    </div>
  );
}
