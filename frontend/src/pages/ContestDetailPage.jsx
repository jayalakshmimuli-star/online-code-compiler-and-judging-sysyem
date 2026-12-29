import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Trophy, Clock, ArrowLeft, CheckCircle2, ChevronRight, Award } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { contestsService } from "../services/contests";
import { useAuth } from "../context/AuthContext";

export default function ContestDetailPage() {
  const { contestId } = useParams();
  const { user } = useAuth();
  const [contest, setContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState("");

  const fetchContest = async () => {
    setLoading(true);
    try {
      const res = await contestsService.getById(contestId);
      setContest(res.data);
      const lbRes = await contestsService.getLeaderboard(contestId);
      setLeaderboard(lbRes.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Could not load contest details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContest();
  }, [contestId]);

  // Live countdown timer calculation
  useEffect(() => {
    if (!contest) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const targetTime = new Date(contest.status === "active" ? contest.end_time : contest.start_time).getTime();
      const diff = targetTime - now;

      if (diff <= 0) {
        setTimeLeft(contest.status === "active" ? "Contest Ended" : "Starting now!");
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [contest]);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-400 font-medium">Loading contest...</p>
      </div>
    );
  }

  if (!contest) {
    return <div className="text-center py-20 text-slate-400">Contest not found.</div>;
  }

  const isActive = contest.status === "active";

  return (
    <div className="space-y-8 animate-fade-in">
      <Link to="/contests" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Contests
      </Link>

      {/* Contest Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-850 to-purple-950/40 border border-navy-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant={isActive ? "green" : "purple"}>{contest.status.toUpperCase()}</Badge>
            <span className="text-xs text-slate-400">Duration: {contest.duration_minutes} Minutes</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">{contest.title}</h1>
          <p className="text-sm text-slate-400 max-w-xl">{contest.description}</p>
        </div>

        {/* Live Timer Box */}
        <div className="p-4 rounded-xl bg-navy-950 border border-purple-500/20 text-center min-w-44 shrink-0 shadow-lg">
          <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
            {isActive ? "Time Remaining" : "Countdown to Start"}
          </p>
          <p className="text-xl font-mono font-bold text-arena-cyan mt-1">{timeLeft || "Calculating..."}</p>
        </div>
      </div>

      {/* Contest Problems List */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          Contest Problems
        </h2>

        {contest.problems && contest.problems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {contest.problems.map((p, idx) => (
              <Card key={p.id} hover className="p-5 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400 font-bold">Problem {String.fromCharCode(65 + idx)}</span>
                    <Badge variant={p.difficulty}>{p.difficulty}</Badge>
                  </div>
                  <h3 className="font-semibold text-slate-200">{p.title}</h3>
                  <p className="text-xs text-arena-purple font-mono">Score: {p.points} Points</p>
                </div>
                <Link to={`/problems/${p.id}`}>
                  <Button variant="secondary" size="sm">
                    Solve
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-10 text-slate-400 text-xs">
            Problems will be revealed once the contest officially starts.
          </Card>
        )}
      </div>

      {/* Contest Live Standings */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100">Contest Standings</h2>
        <Card padding={false} className="border-navy-800 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-950 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-navy-800">
              <tr>
                <th className="py-3 px-4 w-20 text-center">Rank</th>
                <th className="py-3 px-4">Participant</th>
                <th className="py-3 px-4 w-32 text-center">Score</th>
                <th className="py-3 px-4 w-36 text-right">Penalty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 font-normal">
              {leaderboard.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-slate-400 text-xs">
                    No submissions recorded yet for this contest.
                  </td>
                </tr>
              ) : (
                leaderboard.map((row) => (
                  <tr key={row.user_id} className="hover:bg-navy-850/60">
                    <td className="py-3 px-4 text-center font-mono text-xs font-semibold text-slate-300">
                      #{row.rank}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{row.username}</td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-arena-cyan">
                      {row.score} pts
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-400">
                      {row.penalty_time}m
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
