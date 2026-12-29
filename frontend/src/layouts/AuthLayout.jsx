import { Outlet, Link } from "react-router-dom";
import { Code2, ShieldCheck, Zap, Bot, Trophy } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-arena-purple via-arena-blue to-arena-cyan flex items-center justify-center shadow-xl shadow-purple-500/25 group-hover:scale-105 transition-transform">
            <Code2 className="w-7 h-7 text-white" />
          </div>
          <span className="text-3xl font-black bg-gradient-to-r from-white via-slate-200 to-arena-cyan bg-clip-text text-transparent">
            CodeArena
          </span>
        </Link>
        <p className="text-sm text-slate-400 font-medium">
          The Next-Generation Competitive Coding Platform
        </p>
      </div>

      {/* Main Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4 sm:px-0">
        <div className="bg-navy-900/90 backdrop-blur-xl py-8 px-6 sm:px-10 shadow-2xl rounded-2xl border border-navy-800">
          <Outlet />
        </div>

        {/* Feature Pills Footer */}
        <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-arena-cyan" /> Instant Judge
          </span>
          <span className="flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5 text-arena-purple" /> AI Mentor
          </span>
          <span className="flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" /> Rated Contests
          </span>
        </div>
      </div>
    </div>
  );
}
