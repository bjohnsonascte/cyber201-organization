import React from "react";
import CommandRail from "@/components/dashboard/CommandRail"; // Make sure this path matches your component

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-[#020617]">
      {/* 1. The Sidebar (Fixed Width) */}
      <aside className="w-20 flex-shrink-0 border-r border-[#1e293b] bg-[#0f172a]">
        <CommandRail />
      </aside>

      {/* 2. The Main Content (Takes remaining space) */}
      <main className="flex-1 overflow-y-auto relative p-0">
        {children}
      </main>
    </div>
  );
}