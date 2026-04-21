"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Sparkles, Eye, EyeOff, Loader2, Lock, Mail, ArrowRight } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid credentials");
    } else {
      router.push("/");
      router.refresh();
    }
  };

  const fillDemo = (type: "admin" | "user") => {
    if (type === "admin") {
      setEmail("admin@conisland.com");
      setPassword("admin123");
    } else {
      setEmail("user@conisland.com");
      setPassword("user123");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: "#0c0c0f" }}
    >
      {/* Background - Bloomberg terminal inspired */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 120%, rgba(232,168,56,0.04) 0%, transparent 50%)" }}
      />
      
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{ 
          backgroundImage: `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo - Premium, restrained */}
        <div className="flex flex-col items-center mb-10">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
            style={{
              background: "rgba(232,168,56,0.08)",
              border: "1px solid rgba(232,168,56,0.2)",
            }}
          >
            <Sparkles className="w-5 h-5" style={{ color: "#e8a838" }} />
          </div>
          <h1 
            className="text-xl font-medium tracking-tight"
            style={{ color: "#f0f0f0", fontFamily: "Bricolage Grotesque, sans-serif" }}
          >
            ConIsland
          </h1>
          <p className="text-xs mt-1 tracking-wide" style={{ color: "#6b6b75" }}>
            Enterprise Operations Platform
          </p>
        </div>

        {/* Card - Premium, minimal */}
        <div
          className="rounded-lg p-6"
          style={{
            background: "#121215",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div className="mb-6">
            <h2 
              className="text-base font-medium mb-1" 
              style={{ color: "#e8e8ec", fontFamily: "Bricolage Grotesque, sans-serif" }}
            >
              Sign in
            </h2>
            <p className="text-xs" style={{ color: "#6b6b75" }}>
              Access your workspace
            </p>
          </div>

          {/* Demo Buttons - Minimal, purposeful */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            <button
              type="button"
              onClick={() => fillDemo("admin")}
              className="py-2 px-3 rounded text-xs font-medium transition-all text-center"
              style={{
                background: "rgba(232,168,56,0.06)",
                border: "1px solid rgba(232,168,56,0.15)",
                color: "#c9c9d0",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = "rgba(232,168,56,0.1)";
                e.currentTarget.style.borderColor = "rgba(232,168,56,0.3)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "rgba(232,168,56,0.06)";
                e.currentTarget.style.borderColor = "rgba(232,168,56,0.15)";
              }}
            >
              Demo Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo("user")}
              className="py-2 px-3 rounded text-xs font-medium transition-all text-center"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#8a8a95",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.06)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.04)";
              }}
            >
              Demo User
            </button>
          </div>

          {/* Divider - Clean */}
          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }} />
            </div>
            <div className="relative flex justify-center">
              <span 
                className="px-2 text-[10px] uppercase tracking-widest" 
                style={{ background: "#121215", color: "#4a4a55" }}
              >
                Credentials
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Email - Clean input */}
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@company.com"
                required
                className="w-full px-3 py-2.5 rounded text-sm outline-none transition-all placeholder:text-[#4a4a55]"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#e8e8ec",
                  fontFamily: "Figtree, sans-serif",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(232,168,56,0.4)";
                  e.currentTarget.style.background = "rgba(232,168,56,0.03)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                }}
              />
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full px-3 py-2.5 rounded text-sm outline-none transition-all placeholder:text-[#4a4a55]"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#e8e8ec",
                  fontFamily: "Figtree, sans-serif",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(232,168,56,0.4)";
                  e.currentTarget.style.background = "rgba(232,168,56,0.03)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPass ? (
                  <EyeOff className="w-3.5 h-3.5" style={{ color: "#4a4a55" }} />
                ) : (
                  <Eye className="w-3.5 h-3.5" style={{ color: "#4a4a55" }} />
                )}
              </button>
            </div>

            {/* Error */}
            {error && (
              <p className="text-xs py-2 px-3 rounded" style={{ background: "rgba(239,68,68,0.08)", color: "#ef4444" }}>
                {error}
              </p>
            )}

            {/* Submit - Golden accent, rare and powerful */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded text-sm font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ 
                background: "#e8a838", 
                color: "#0c0c0f",
                fontFamily: "Figtree, sans-serif",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = "#f0b848";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "#e8a838";
              }}
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span style={{ letterSpacing: "0.02em" }}>Continue</span>
              )}
            </button>
          </form>
        </div>

        {/* Footer - Minimal */}
        <div className="mt-6">
          <p className="text-center text-[10px]" style={{ color: "#4a4a55", fontFamily: "Figtree, sans-serif" }}>
            <span style={{ color: "#6b6b75" }}>Admin:</span> admin@conisland.com / admin123
            <span style={{ margin: "0 6px", color: "#3a3a42" }}>·</span>
            <span style={{ color: "#6b6b75" }}>User:</span> user@conisland.com / user123
          </p>
        </div>
      </div>
    </div>
  );
}