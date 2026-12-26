"use client";

import React from "react";
import { SubAdminsAndStatsTab } from "@/components/admin/SubAdminsAndStatsTab";

export default function AdminSubAdminsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sub-Accounts & Monthly Stats</h1>
      </div>
      <SubAdminsAndStatsTab isMainAdmin={true} refreshTrigger={0} />
    </div>
  );
}
