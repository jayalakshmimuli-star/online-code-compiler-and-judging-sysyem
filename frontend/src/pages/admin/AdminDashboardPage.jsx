import { useState, useEffect } from "react";
import { Users, BookOpen, Terminal, Trophy, ShieldCheck, BarChart3 } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import api from "../../services/api";

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get("/api/admin/analytics");
        setAnalytics(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-400 font-medium">Loading platform analytics...</p>
      </div>
    );
  }

  const vd = analytics?.verdict_distribution || {};
  const verdictChartData = [
    { name: "Accepted", count: vd["Accepted"] || 0, color: "#10b981" },
    { name: "Wrong Answer", count: vd["Wrong Answer"] || 0, color: "#ef4444" },
    { name: "Compilation Error", count: vd["Compilation Error"] || 0, color: "#f59e0b" },
    { name: "Runtime Error", count: vd["Runtime Error"] || 0, color: "#dc2626" },
    { name: "TLE", count: vd["Time Limit Exceeded"] || 0, color: "#eab308" }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-amber-400" />
          Admin Overview & Platform Metrics
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor judging workloads, submission distributions, and user activities.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-semibold">Total Users</span>
            <Users className="w-4 h-4 text-arena-blue" />
          </div>
          <p className="text-3xl font-black text-white">{analytics?.total_users || 0}</p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-semibold">Total Problems</span>
            <BookOpen className="w-4 h-4 text-arena-cyan" />
          </div>
          <p className="text-3xl font-black text-white">{analytics?.total_problems || 0}</p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-semibold">Total Submissions</span>
            <Terminal className="w-4 h-4 text-arena-purple" />
          </div>
          <p className="text-3xl font-black text-white">{analytics?.total_submissions || 0}</p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-semibold">Total Contests</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-black text-white">{analytics?.total_contests || 0}</p>
        </Card>
      </div>

      {/* Verdict Breakdown Bar Chart */}
      <Card className="p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-arena-cyan" />
          Platform Verdict Distribution
        </h3>
        <p className="text-xs text-slate-400">
          Aggregated breakdown across all student and contestant submissions.
        </p>
        <div className="h-64 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={verdictChartData}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {verdictChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
