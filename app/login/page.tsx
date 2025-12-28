"use client";

import { signIn } from "next-auth/react";
import { Terminal } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSignIn = async () => {
    setError(null);
    try {
      const result = await signIn("google", {
        callbackUrl: "/dashboard",
        redirect: true,
      });
    } catch (err) {
      setError("Failed to sign in. Please try again.");
    }
  };

  const skipLogin = () => {
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-8 max-w-md w-full">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#00AEEF] rounded-sm flex items-center justify-center mb-4">
            <Terminal className="w-10 h-10 text-[#020617]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-200 mb-2">
            Instructor Dashboard
          </h1>
          <p className="text-sm text-slate-400 font-mono text-center">
            Access restricted to @ascte.org domain
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-sm">
            <p className="text-sm text-red-400 font-mono">{error}</p>
          </div>
        )}

        <button
          onClick={handleSignIn}
          className="w-full px-6 py-3 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors border-2 border-[#00AEEF]"
        >
          Sign in with Google
        </button>

        {/* Development Bypass */}
        <button
          onClick={skipLogin}
          className="w-full mt-4 px-6 py-3 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors border border-[#1e293b]"
        >
          Skip Login (Development)
        </button>

        <p className="mt-6 text-xs text-slate-500 font-mono text-center">
          You must sign in with an @ascte.org email address
        </p>
      </div>
    </div>
  );
}

