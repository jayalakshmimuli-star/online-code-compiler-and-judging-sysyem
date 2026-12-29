import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Trophy, Flame, Sparkles, Award, Medal } from "lucide-react";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import api from "../services/api";

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState("global"); // 'global', 'weekly', 'monthly'
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/leaderboard/${activeTab}`);
        setLeaderboard(res.data || []);
      } catch (err) {
        console.error("Leaderboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [activeTab]);

  const getRankBadge = (rank) => {
    if (rank === 1) return <span className="text-amber-400 font-bold flex items-center justify-center"><Trophy className="w-5 h-5" /></span>;
    if (rank === 2) return <span className="text-slate-300 font-bold flex items-center justify-center"><Medal className="w-5 h-5" /></span>;
    if (rank === 3) return <span className="text-amber-600 font-bold flex items-center justify-center"><Medal className="w-5 h-5" /></span>;
    return <span className="font-mono text-slate-400 font-semibold">#{rank}</span>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-400" />
            Competitive Leaderboards
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track top coders by total XP, problem solving accuracy, and active streaks.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-1 p-1 bg-navy-900 border border-navy-800 rounded-xl text-xs font-semibold">
          {["global", "weekly", "monthly"].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                activeTab === t
                  ? "bg-arena-purple text-white shadow-md shadow-purple-600/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard Table Card */}
      <Card padding={false} className="border-navy-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-950 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-navy-800">
              <tr>
                <th className="py-3 px-4 w-16 text-center">Rank</th>
                <th className="py-3 px-4">Coder</th>
                <th className="py-3 px-4 w-32">Tier</th>
                <th className="py-3 px-4 w-28 text-center">Problems</th>
                <th className="py-3 px-4 w-28 text-center">Streak</th>
                <th className="py-3 px-4 w-36 text-right">Total XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 font-normal">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <Spinner size="md" className="mx-auto mb-2" />
                    <span>Loading rankings...</span>
                  </td>
                </tr>
              ) : leaderboard.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No leaderboard activity recorded yet.
                  </td>
                </tr>
              ) : (
                leaderboard.map((entry) => (
                  <tr key={entry.user_id} className="hover:bg-navy-850/60 transition-colors">
                    <td className="py-3.5 px-4 text-center">
                      {getRankBadge(entry.rank)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-arena-purple to-arena-blue flex items-center justify-center text-white text-xs font-bold">
                          {entry.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <Link to={`/profile/${entry.username}`} className="font-semibold text-slate-200 hover:text-arena-cyan">
                            {entry.username}
                          </Link>
                          <p className="text-[11px] text-slate-400">{entry.full_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="cyan">{entry.user_rank}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-xs text-slate-200">
                      {entry.solved_count}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-xs text-orange-400 font-semibold font-mono">
                        <Flame className="w-3.5 h-3.5" /> {entry.streak}d
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-bold text-arena-purple">
                      {entry.total_xp.toLocaleString()} XP
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
