import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Code2, Zap, Bot, Trophy, ArrowRight, CheckCircle2,
  Terminal, ShieldCheck, Sparkles, Star, Users, Brain, Play
} from "lucide-react";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { useAuth } from "../context/AuthContext";

export default function LandingPage() {
  const { user } = useAuth();
  const [activeCodeLang, setActiveCodeLang] = useState("python");

  const codeSnippets = {
    python: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

# Executed in sandboxed Docker environment
# Status: Accepted | Time: 0.02s | Memory: 14MB`,
    cpp: `#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); ++i) {
        int comp = target - nums[i];
        if (seen.count(comp)) return {seen[comp], i};
        seen[nums[i]] = i;
    }
    return {};
}`,
    java: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[0];
    }
}`
  };

  return (
    <div className="space-y-24 py-8">
      {/* 1. HERO SECTION */}
      <section className="relative text-center max-w-4xl mx-auto space-y-8 pt-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-navy-900 border border-purple-500/30 text-purple-300 text-xs font-semibold shadow-lg shadow-purple-950/20 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-arena-cyan" />
          <span>Powered by Docker Isolation & Gemini AI</span>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white leading-tight">
            Code. Compete.{" "}
            <span className="bg-gradient-to-r from-arena-purple via-arena-blue to-arena-cyan bg-clip-text text-transparent">
              Conquer.
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-light">
            An advanced online code compiler and automated judging platform. Master algorithms across C, C++, Python, and Java with real-time verdicts and intelligent AI mentorship.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          {user ? (
            <Link to="/dashboard">
              <Button size="lg" variant="primary" icon={ArrowRight}>
                Enter Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/register">
                <Button size="lg" variant="primary" icon={ArrowRight}>
                  Start Coding Free
                </Button>
              </Link>
              <Link to="/problems">
                <Button size="lg" variant="secondary" icon={Code2}>
                  Explore Problems
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* 2. INTERACTIVE CODE EDITOR PREVIEW */}
        <div className="pt-8">
          <div className="bg-navy-900 border border-navy-700 rounded-2xl shadow-2xl overflow-hidden text-left glow-purple">
            <div className="bg-navy-950 px-4 py-3 border-b border-navy-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                <span className="ml-3 text-xs font-mono text-slate-400">solution.{activeCodeLang}</span>
              </div>
              <div className="flex items-center gap-2">
                {["python", "cpp", "java"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setActiveCodeLang(lang)}
                    className={`px-2.5 py-1 rounded text-xs font-medium uppercase tracking-wider transition-colors ${
                      activeCodeLang === lang
                        ? "bg-arena-purple text-white"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            <pre className="p-5 font-mono text-xs sm:text-sm text-slate-200 overflow-x-auto leading-relaxed bg-navy-900/90">
              <code>{codeSnippets[activeCodeLang]}</code>
            </pre>
            <div className="bg-navy-950/80 px-4 py-2.5 border-t border-navy-800 flex items-center justify-between text-xs font-mono">
              <span className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Passed 5/5 Hidden Test Cases
              </span>
              <span className="text-slate-400">Memory: 14.2 MB | Runtime: 18ms</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PLATFORM STATISTICS */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: "DSA Problems", val: "30+", desc: "Arrays to Graph Theory" },
          { label: "Execution Speed", val: "< 50ms", desc: "Fast sandboxed runtime" },
          { label: "Supported Languages", val: "4 Major", desc: "Python, C++, C, Java" },
          { label: "Automated Evaluation", val: "100%", desc: "Sample & hidden test cases" }
        ].map((stat, i) => (
          <Card key={i} className="text-center p-6 border-navy-800 bg-navy-900/60">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white mb-1">
              <span className="bg-gradient-to-r from-arena-purple to-arena-cyan bg-clip-text text-transparent">
                {stat.val}
              </span>
            </h3>
            <p className="text-sm font-semibold text-slate-200">{stat.label}</p>
            <p className="text-xs text-slate-400 mt-1">{stat.desc}</p>
          </Card>
        ))}
      </section>

      {/* 4. CORE FEATURES */}
      <section className="space-y-10">
        <div className="text-center space-y-3">
          <Badge variant="purple">Architecture & Features</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Engineered for High-Performance Coding
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm">
            Everything you need to practice, learn, debug, and participate in competitive programming.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hover className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-arena-purple">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-100">Isolated Code Execution</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Standard input/output pipes with strict timeout (2.0s), memory capping (256MB), and compilation error diagnostics.
            </p>
          </Card>

          <Card hover className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-arena-cyan">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-100">AI Code Mentor</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Integrated with Google Gemini 3.8 Flash. Line-by-line explanations, bug detection, time/space complexity, and progressive hints.
            </p>
          </Card>

          <Card hover className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-100">Contests & Leaderboards</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Live countdown timers, timed submissions with penalty scoring, and competitive global and weekly rankings.
            </p>
          </Card>
        </div>
      </section>

      {/* 5. AI CODE MENTOR PREVIEW */}
      <section className="bg-gradient-to-r from-purple-950/30 via-navy-900 to-cyan-950/30 border border-navy-700 rounded-3xl p-8 sm:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <Badge variant="cyan">AI Integration</Badge>
            <h2 className="text-3xl font-extrabold text-white leading-tight">
              Stuck on a tricky bug? <br />
              Meet your personal AI Mentor.
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              CodeArena integrates an AI mentor right inside the split-screen coding editor. Instead of giving away the entire solution, it teaches you the algorithmic intuition.
            </p>
            <div className="space-y-3">
              {[
                "Step-by-step code line explanations",
                "Deep error root-cause debugging",
                "Time & Space Big-O Complexity analyzer",
                "Tiered hints (gentle concept to pseudo-code)"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-arena-cyan shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-navy-950 rounded-2xl border border-navy-700 p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 border-b border-navy-800 pb-3">
              <Brain className="w-5 h-5 text-arena-purple" />
              <span className="text-sm font-semibold text-slate-100">AI Mentor Insight</span>
              <span className="ml-auto text-[10px] text-slate-500 uppercase tracking-wider font-mono">Gemini 3.8 Flash</span>
            </div>
            <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <p className="text-purple-300 font-medium">💡 Hint 1: Data Structure Intuition</p>
              <p>
                Notice you are searching for a complement element <code className="text-cyan-300">target - x</code> in nested loops. Can you replace the inner loop by storing past elements in a Hash Map to look them up in $O(1)$ time?
              </p>
              <div className="bg-navy-900 p-3 rounded-lg border border-navy-800 text-[11px] font-mono text-emerald-400">
                Time Complexity: $O(N)$ vs previous $O(N^2)$
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="text-center max-w-2xl mx-auto space-y-6 py-6">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
          Ready to level up your coding skills?
        </h2>
        <p className="text-sm text-slate-400">
          Join CodeArena today. Solve problems, track streaks, earn XP badges, and conquer the leaderboard.
        </p>
        <div>
          <Link to={user ? "/problems" : "/register"}>
            <Button size="lg" variant="primary" icon={ArrowRight}>
              {user ? "Jump Into Problems" : "Create Free Account"}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
