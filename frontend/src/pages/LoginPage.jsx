import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, LogIn } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email_or_username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const from = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email_or_username.trim() || !formData.password) {
      setError("Please fill in both fields.");
      return;
    }

    setLoading(true);
    try {
      await login(formData);
      toast.success("Welcome back to CodeArena!");
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.detail || "Invalid credentials. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white tracking-tight">Sign In</h2>
        <p className="text-xs text-slate-400 mt-1">
          Continue your competitive coding journey
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium animate-fade-in">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Username or Email"
          type="text"
          placeholder="e.g. alex_coder or alex@example.com"
          value={formData.email_or_username}
          onChange={(e) => setFormData({ ...formData, email_or_username: e.target.value })}
          icon={Mail}
          required
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            icon={Lock}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-8 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={loading}
          icon={LogIn}
          className="w-full mt-2"
        >
          Sign In to Arena
        </Button>
      </form>

      {/* Demo Credentials Helper */}
      <div className="p-3 bg-navy-850 rounded-lg border border-navy-750 text-[11px] text-slate-400 space-y-1">
        <p className="font-semibold text-slate-300">Quick Demo Accounts:</p>
        <p>Admin: <span className="font-mono text-cyan-400">admin</span> / <span className="font-mono text-cyan-400">Admin123!</span></p>
        <p>User: <span className="font-mono text-purple-400">alex_coder</span> / <span className="font-mono text-purple-400">User123!</span></p>
      </div>

      <div className="text-center text-xs text-slate-400">
        Don&apos;t have an account?{" "}
        <Link to="/register" className="text-arena-cyan hover:underline font-semibold">
          Create one now
        </Link>
      </div>
    </div>
  );
}
