"use client";

import { useAppStore } from "@/lib/store";
import { Users, Settings } from "lucide-react";
import Link from "next/link";

export default function ClassManager() {
  const { activeClass, setActiveClass, classes } = useAppStore();

  return (
    <div className="flex items-center gap-3">
      <Users className="w-5 h-5 text-[#00AEEF]" />
      <select
        value={activeClass?.id || ""}
        onChange={(e) => {
          const selected = classes.find((c) => c.id === e.target.value);
          setActiveClass(selected || null);
        }}
        className="bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 font-mono focus:outline-none focus:border-[#00AEEF] min-w-[200px]"
      >
        <option value="">Select a class...</option>
        {classes.map((cls) => (
          <option key={cls.id} value={cls.id}>
            {cls.name}
          </option>
        ))}
      </select>
      {activeClass && (
        <>
          <span className="text-xs text-slate-400 font-mono">
            ({activeClass.students.length} students)
          </span>
          <Link
            href="/dashboard/classes"
            className="p-2 bg-[#1e293b] text-slate-200 rounded-sm hover:bg-[#1e293b]/80 transition-colors"
            title="Manage Class"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </>
      )}
    </div>
  );
}

