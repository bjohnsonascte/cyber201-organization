"use client";

import { LayoutDashboard, Calendar, FileJson, Terminal, Users } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function CommandRail() {
  const pathname = usePathname();

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Calendar, label: "Schedule", path: "/dashboard/schedule" },
    { icon: FileJson, label: "Resources", path: "/dashboard/resources" },
    { icon: Users, label: "Classes", path: "/dashboard/classes" },
    { icon: Terminal, label: "Tasks", path: "/dashboard/runbook" },
  ];

  return (
    <div className="h-full w-20 bg-[#0f172a] flex flex-col items-center py-6 sticky top-0">
      {/* Logo/Header Area */}
      <Link href="/dashboard" className="mb-8 cursor-pointer">
        <div className="w-10 h-10 bg-[#00AEEF] rounded-sm flex items-center justify-center hover:bg-[#00AEEF]/90 transition-colors">
          <Terminal className="w-6 h-6 text-[#020617]" />
        </div>
      </Link>

      {/* Navigation Icons */}
      <nav className="flex flex-col gap-6 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.label}
              href={item.path}
              className={`w-12 h-12 flex items-center justify-center rounded-sm transition-all group ${
                isActive
                  ? "bg-[#00AEEF] text-[#020617]"
                  : "text-slate-400 hover:text-[#00AEEF] hover:bg-[#1e293b]"
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5" />
            </Link>
          );
        })}
      </nav>

    </div>
  );
}

