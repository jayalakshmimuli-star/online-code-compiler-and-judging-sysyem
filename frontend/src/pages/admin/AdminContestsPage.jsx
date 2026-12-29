import { useState, useEffect } from "react";
import { Trophy, Calendar, Plus, Clock } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Spinner from "../../components/ui/Spinner";
import api from "../../services/api";

export default function AdminContestsPage() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration_minutes: 120,
    start_time: ""
  });
  const [saving, setSaving] = useState(false);

  const fetchContests = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/contests");
      setContests(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load contests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContests();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Contest Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Schedule and configure timed competitive coding rounds.
          </p>
        </div>
      </div>

      <Card padding={false} className="border-navy-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-950 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-navy-800">
              <tr>
                <th className="py-3 px-4 w-16">ID</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4 w-28">Status</th>
                <th className="py-3 px-4 w-32 text-center">Duration</th>
                <th className="py-3 px-4 w-36 text-center">Participants</th>
                <th className="py-3 px-4 w-44">Start Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 font-normal">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <Spinner size="md" className="mx-auto mb-2" />
                    <span>Loading contests...</span>
                  </td>
                </tr>
              ) : (
                contests.map((c) => (
                  <tr key={c.id} className="hover:bg-navy-850/60">
                    <td className="py-3 px-4 font-mono text-xs text-slate-400">#{c.id}</td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{c.title}</td>
                    <td className="py-3 px-4">
                      <Badge variant={c.status === "active" ? "green" : "purple"}>
                        {c.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs text-slate-300">
                      {c.duration_minutes}m
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs text-arena-cyan">
                      {c.participant_count}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">
                      {new Date(c.start_time).toLocaleString()}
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
