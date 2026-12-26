"use client";

import React from "react";
import { SubAdminsAndStatsTab } from "@/components/admin/SubAdminsAndStatsTab";

export default function SubAdminStatsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Monthly Stats</h1>
      </div>
      <SubAdminsAndStatsTab isMainAdmin={false} refreshTrigger={0} />
    </div>
  );
}
