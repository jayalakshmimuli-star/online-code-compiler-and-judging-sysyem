import { useState, useEffect } from "react";
import { Users, Shield, CheckCircle2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import api from "../../services/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/users?limit=50");
      setUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (userId, currentActive) => {
    try {
      await api.put(`/api/admin/users/${userId}/status?is_active=${!currentActive}`);
      toast.success(`User ${!currentActive ? "activated" : "deactivated"}.`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Action failed.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Registered Users</h1>
        <p className="text-xs text-slate-400 mt-1">
          Review accounts, permissions, roles, and access controls.
        </p>
      </div>

      <Card padding={false} className="border-navy-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-950 text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-navy-800">
              <tr>
                <th className="py-3 px-4 w-16">ID</th>
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4 w-28">Role</th>
                <th className="py-3 px-4 w-32 text-center">XP</th>
                <th className="py-3 px-4 w-28 text-center">Status</th>
                <th className="py-3 px-4 w-28 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 font-normal">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <Spinner size="md" className="mx-auto mb-2" />
                    <span>Loading users...</span>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-navy-850/60">
                    <td className="py-3 px-4 font-mono text-xs text-slate-400">#{u.id}</td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{u.username}</td>
                    <td className="py-3 px-4 text-xs text-slate-400">{u.email}</td>
                    <td className="py-3 px-4">
                      <Badge variant={u.role === "admin" ? "purple" : "default"}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs text-arena-cyan font-bold">
                      {u.total_xp}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs font-semibold ${u.is_active ? "text-emerald-400" : "text-rose-400"}`}>
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {u.role !== "admin" && (
                        <button
                          onClick={() => handleToggleStatus(u.id, u.is_active)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded transition-colors ${
                            u.is_active
                              ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                              : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                          }`}
                        >
                          {u.is_active ? "Deactivate" : "Activate"}
                        </button>
                      )}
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
