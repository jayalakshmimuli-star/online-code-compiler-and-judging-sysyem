import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Flame, Trophy, CheckCircle, Clock, Zap, Target,
  ArrowRight, Sparkles, TrendingUp, Calendar, AlertCircle
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area
} from "recharts";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { dashboardService } from "../services/dashboard";
import { useAuth } from "../context/AuthContext";
import { DIFFICULTY_COLORS, VERDICT_COLORS } from "../utils/constants";

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardService.getOverview();
        setData(res);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-400 font-medium">Loading your coding stats...</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const weekly = data?.activity?.weekly_chart || [];
  const heatmap = data?.activity?.heatmap || [];
  const recommendations = data?.recommendations || [];
  const recentSubmissions = data?.recent_submissions || [];
  const upcomingContests = data?.upcoming_contests || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. GREETING & HERO PROFILE BAR */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-850 to-purple-950/30 border border-navy-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-arena-purple to-arena-cyan flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-purple-500/20">
            {user?.username ? user.username.charAt(0).toUpperCase() : "U"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white">
                Welcome, {stats.full_name || user?.username}!
              </h1>
              <Badge variant="cyan">{stats.user_rank || "Novice"}</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Global Rank #{stats.global_rank || "–"} • {stats.total_xp || 0} Total XP Earned
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-navy-950/80 rounded-xl border border-orange-500/20">
            <Flame className="w-5 h-5 text-orange-400 animate-bounce" />
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Streak</p>
              <p className="text-sm font-bold text-slate-100">{stats.current_streak || 0} Days</p>
            </div>
          </div>
          <Link to="/problems">
            <Button variant="primary" size="md" icon={ArrowRight}>
              Continue Practice
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. STATS CARDS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 space-y-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Problems Solved</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{stats.total_solved || 0}</span>
            <span className="text-xs text-slate-500 font-medium">problems</span>
          </div>
          {/* Difficulty breakdown */}
          <div className="pt-2 flex items-center gap-2 text-xs">
            <span className="text-emerald-400 font-semibold">{stats.easy_solved || 0}E</span>
            <span className="text-slate-600">/</span>
            <span className="text-amber-400 font-semibold">{stats.medium_solved || 0}M</span>
            <span className="text-slate-600">/</span>
            <span className="text-rose-400 font-semibold">{stats.hard_solved || 0}H</span>
          </div>
        </Card>

        <Card className="p-5 space-y-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Acceptance Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-400">{stats.acceptance_rate || 0}%</span>
          </div>
          <p className="text-xs text-slate-500 pt-2">
            Out of {stats.total_submissions || 0} total submissions
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Current Tier</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-arena-cyan">{stats.user_rank || "Novice"}</span>
          </div>
          <p className="text-xs text-slate-500 pt-2">
            Next Tier at {stats.total_xp < 500 ? "500 XP" : stats.total_xp < 1500 ? "1,500 XP" : "3,500 XP"}
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Max Streak</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-400">{stats.max_streak || 0}</span>
            <span className="text-xs text-slate-500 font-medium">days</span>
          </div>
          <p className="text-xs text-slate-500 pt-2">Daily practice record</p>
        </Card>
      </div>

      {/* 3. CHARTS ROW: WEEKLY ACTIVITY & HEATMAP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Submissions Bar Chart */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-arena-purple" />
              Weekly Activity
            </h3>
            <span className="text-xs text-slate-400">Last 7 Days</span>
          </div>
          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                />
                <Bar dataKey="submissions" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Submissions" />
                <Bar dataKey="solved" fill="#10b981" radius={[4, 4, 0, 0]} name="Solved" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Contribution Activity Grid */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-arena-cyan" />
              Practice Heatmap
            </h3>
            <span className="text-xs text-slate-400">Daily Consistency</span>
          </div>

          <p className="text-xs text-slate-400">
            Keep your streak active every single day to climb the competitive leaderboard.
          </p>

          <div className="grid grid-cols-12 gap-1.5 pt-4">
            {Array.from({ length: 48 }).map((_, idx) => {
              const act = heatmap[idx] || {};
              const count = act.count || 0;
              const bg =
                count >= 4
                  ? "bg-emerald-500"
                  : count >= 2
                  ? "bg-emerald-600"
                  : count >= 1
                  ? "bg-emerald-700/60"
                  : "bg-navy-800";
              return (
                <div
                  key={idx}
                  title={`${act.date || "Day " + (idx + 1)}: ${count} submissions`}
                  className={`w-full aspect-square rounded-sm ${bg} hover:ring-1 hover:ring-slate-300 transition-all cursor-pointer`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-navy-800">
            <span>Less</span>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-navy-800 rounded-sm" />
              <span className="w-2.5 h-2.5 bg-emerald-700/60 rounded-sm" />
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-sm" />
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm" />
            </div>
            <span>More</span>
          </div>
        </Card>
      </div>

      {/* 4. SMART RECOMMENDATIONS & RECENT SUBMISSIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recommended Problems */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Target className="w-4 h-4 text-arena-cyan" />
              Smart Learning Roadmap
            </h3>
            <Link to="/problems" className="text-xs text-arena-cyan hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recommendations.length > 0 ? (
              recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-navy-850 border border-navy-750 hover:border-navy-700 transition-all flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/problems/${rec.problem.id}`}
                        className="text-sm font-semibold text-white hover:text-arena-cyan transition-colors"
                      >
                        {rec.problem.title}
                      </Link>
                      <Badge variant={rec.problem.difficulty}>{rec.problem.difficulty}</Badge>
                    </div>
                    <p className="text-[11px] text-slate-400">{rec.reason}</p>
                  </div>
                  <Link to={`/problems/${rec.problem.id}`}>
                    <Button variant="secondary" size="sm">
                      Solve
                    </Button>
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">No recommendations yet. Start solving problems!</p>
            )}
          </div>
        </Card>

        {/* Recent Submissions */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-arena-purple" />
              Recent Submissions
            </h3>
            <Link to="/submissions" className="text-xs text-arena-purple hover:underline">
              Full History
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentSubmissions.length > 0 ? (
              recentSubmissions.map((sub) => {
                const isAccepted = sub.verdict === "Accepted";
                return (
                  <div
                    key={sub.id}
                    className="p-3 rounded-lg bg-navy-850 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-200">{sub.problem_title}</p>
                      <span className="text-[10px] text-slate-400 font-mono uppercase">{sub.language}</span>
                    </div>
                    <div className="text-right">
                      <span
                        className={`font-semibold ${
                          isAccepted ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {sub.verdict}
                      </span>
                      <p className="text-[10px] text-slate-500 font-mono">{sub.execution_time}s</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">
                No recent submissions. Open a problem to submit your code!
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
