import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  User, Mail, Globe, Link as LinkIcon, Calendar, Flame, Trophy,
  Award, Edit3, CheckCircle2, Sparkles
} from "lucide-react";
import toast from "react-hot-toast";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Spinner from "../components/ui/Spinner";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { username: paramUsername } = useParams();
  const { user: authUser, updateUserProfile } = useAuth();
  const targetUsername = paramUsername || authUser?.username;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: "", bio: "", github_url: "", linkedin_url: "" });
  const [saving, setSaving] = useState(false);

  const isOwnProfile = !paramUsername || paramUsername === authUser?.username;

  const fetchProfile = async () => {
    if (!targetUsername) return;
    setLoading(true);
    try {
      const res = await api.get(`/api/users/profile/${targetUsername}`);
      setProfile(res.data);
      setEditForm({
        full_name: res.data.full_name || "",
        bio: res.data.bio || "",
        github_url: res.data.github_url || "",
        linkedin_url: res.data.linkedin_url || ""
      });
    } catch (err) {
      console.error(err);
      toast.error("Could not load user profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [targetUsername]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/users/profile", editForm);
      toast.success("Profile updated successfully!");
      updateUserProfile(editForm);
      setEditModalOpen(false);
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Profile update failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-400 font-medium">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return <div className="text-center py-20 text-slate-400">User profile not found.</div>;
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Header Profile Card */}
      <Card className="p-8 border-navy-800 bg-navy-900/90 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-arena-purple via-arena-blue to-arena-cyan flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-purple-500/20">
              {profile.username ? profile.username.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-white">{profile.full_name || profile.username}</h1>
                <Badge variant="cyan">{profile.user_rank}</Badge>
              </div>
              <p className="text-xs text-slate-400">@{profile.username}</p>
              {profile.bio && <p className="text-xs text-slate-300 max-w-lg pt-1">{profile.bio}</p>}
            </div>
          </div>

          {isOwnProfile && (
            <Button
              variant="secondary"
              size="sm"
              icon={Edit3}
              onClick={() => setEditModalOpen(true)}
            >
              Edit Profile
            </Button>
          )}
        </div>

        {/* Stats strip */}
        <div className="mt-8 pt-6 border-t border-navy-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Total XP</span>
            <p className="text-xl font-mono font-bold text-arena-purple mt-0.5">{profile.total_xp} XP</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Problems Solved</span>
            <p className="text-xl font-mono font-bold text-slate-200 mt-0.5">{profile.solved_count}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Active Streak</span>
            <p className="text-xl font-mono font-bold text-orange-400 mt-0.5 flex items-center justify-center gap-1">
              <Flame className="w-4 h-4" /> {profile.current_streak}d
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Member Since</span>
            <p className="text-sm font-medium text-slate-300 mt-1">
              {new Date(profile.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </Card>

      {/* Achievements Showcase */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-arena-purple" />
          Unlocked Achievements
        </h2>

        {profile.achievements && profile.achievements.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.achievements.map((ach) => (
              <Card key={ach.id} className="p-4 flex items-center gap-3 bg-navy-900 border-navy-800">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-arena-purple shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">{ach.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">{ach.description}</p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-8 text-xs text-slate-400">
            No achievements unlocked yet. Solve coding problems to earn achievement badges!
          </Card>
        )}
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            value={editForm.full_name}
            onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Bio
            </label>
            <textarea
              rows={3}
              value={editForm.bio}
              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
              placeholder="Tell other coders about your software engineering interests..."
              className="w-full bg-navy-850 border border-navy-700 rounded-lg p-2.5 text-sm text-slate-200 focus:outline-none focus:border-arena-purple"
            />
          </div>

          <Input
            label="GitHub URL"
            type="url"
            placeholder="https://github.com/username"
            value={editForm.github_url}
            onChange={(e) => setEditForm({ ...editForm, github_url: e.target.value })}
            icon={Globe}
          />

          <Input
            label="LinkedIn URL"
            type="url"
            placeholder="https://linkedin.com/in/username"
            value={editForm.linkedin_url}
            onChange={(e) => setEditForm({ ...editForm, linkedin_url: e.target.value })}
            icon={LinkIcon}
          />

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
