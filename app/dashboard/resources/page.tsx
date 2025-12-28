"use client";

import ResourceVault from "@/components/dashboard/ResourceVault";
import { Clock, FileJson } from "lucide-react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useAppStore } from "@/lib/store";

export default function ResourcesPage() {
  const { data: session } = useSession();
  const { setCurrentUserId } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load user data when session is available
  useEffect(() => {
    if (session?.user?.email) {
      setCurrentUserId(session.user.email);
    }
  }, [session, setCurrentUserId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-[#020617] p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-200 mb-2">Resources</h1>
          <p className="text-slate-400 font-mono">
            Instructor Dashboard
          </p>
        </div>
        <div className="flex items-center gap-3 bg-[#0f172a] border border-[#1e293b] rounded-sm px-6 py-4">
          <Clock className="w-5 h-5 text-[#00AEEF]" />
          <span className="text-2xl font-mono text-slate-200">
            {formatTime(currentTime)}
          </span>
        </div>
      </div>

      {/* Resources Component */}
      <div className="space-y-6">
        <ResourceVault />
      </div>
    </div>
  );
}

