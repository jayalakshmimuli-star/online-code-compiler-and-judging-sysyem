import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Trophy, Clock, Calendar, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { contestsService } from "../services/contests";
import { useAuth } from "../context/AuthContext";

export default function ContestsPage() {
  const { user } = useAuth();
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchContests = async () => {
    setLoading(true);
    try {
      const res = await contestsService.getAll();
      setContests(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContests();
  }, []);

  const handleRegister = async (contestId) => {
    if (!user) {
      toast.error("Please log in to register for contests.");
      return;
    }
    try {
      await contestsService.register(contestId);
      toast.success("Successfully registered for contest!");
      fetchContests();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Registration failed.");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-amber-400" />
          Coding Contests
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Compete in timed programming rounds against developers worldwide.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-400 font-medium">Loading contests...</p>
        </div>
      ) : contests.length === 0 ? (
        <Card className="text-center py-12 text-slate-400">
          No contests scheduled at the moment. Check back soon!
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {contests.map((c) => {
            const isActive = c.status === "active";
            const isUpcoming = c.status === "upcoming";

            return (
              <Card key={c.id} hover className="p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={isActive ? "green" : isUpcoming ? "purple" : "default"}>
                      {c.status.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" /> {c.duration_minutes} mins
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100">{c.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{c.description}</p>

                  <div className="pt-2 text-xs text-slate-400 space-y-1">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-arena-cyan" />
                      Starts: {new Date(c.start_time).toLocaleString()}
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-arena-purple" />
                      Participants: {c.participant_count} registered
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-navy-800 flex items-center justify-between">
                  <Link to={`/contests/${c.id}`} className="text-xs text-arena-cyan font-semibold hover:underline">
                    View Contest
                  </Link>

                  {c.is_registered ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Registered
                    </span>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleRegister(c.id)}
                    >
                      Register Now
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
