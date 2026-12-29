import { Code2, Globe, Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-navy-950 border-t border-navy-800/80 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-arena-purple to-arena-cyan flex items-center justify-center">
                <Code2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                CodeArena
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Code. Compete. Conquer. The premier AI-powered online code execution platform for developers, students, and competitive programmers worldwide.
            </p>
            <div className="flex items-center gap-3 text-slate-400">
              <a href="https://codearena.dev" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-1 text-xs">
                <Globe className="w-4 h-4" /> Global Community
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Platform</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/problems" className="hover:text-slate-200 transition-colors">Problem Explorer</Link></li>
              <li><Link to="/contests" className="hover:text-slate-200 transition-colors">Coding Contests</Link></li>
              <li><Link to="/leaderboard" className="hover:text-slate-200 transition-colors">Global Leaderboard</Link></li>
              <li><Link to="/submissions" className="hover:text-slate-200 transition-colors">Submission History</Link></li>
            </ul>
          </div>

          {/* Capabilities */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Capabilities</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Python 3 & C++17 Judging</li>
              <li>C & Java 17 Sandboxed Execution</li>
              <li>AI Code Mentor & Debugger</li>
              <li>Hidden Test Case Verification</li>
            </ul>
          </div>

          {/* System Status */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Engine Status</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Judging Engine: Online
              </div>
              <p className="text-xs text-slate-400">
                Time limit enforcement: 2.0s standard<br />
                Memory ceiling: 256MB per process
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-navy-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} CodeArena. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for developers everywhere.
          </p>
        </div>
      </div>
    </footer>
  );
}
