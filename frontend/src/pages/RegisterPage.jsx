import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    confirm_password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = getPasswordStrength(formData.password);
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["bg-red-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name
      });
      toast.success("Account created successfully! Welcome to CodeArena.");
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.detail || "Registration failed. Please check inputs.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white tracking-tight">Create Account</h2>
        <p className="text-xs text-slate-400 mt-1">
          Join thousands of developers competing on CodeArena
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          label="Full Name"
          type="text"
          placeholder="e.g. Alex Chen"
          value={formData.full_name}
          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
          icon={User}
          required
        />

        <Input
          label="Username"
          type="text"
          placeholder="e.g. alex_coder"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          icon={User}
          required
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="alex@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          icon={Mail}
          required
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="Min 6 characters"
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

        {/* Password Strength Indicator */}
        {formData.password && (
          <div className="space-y-1">
            <div className="flex gap-1 h-1.5 w-full bg-navy-800 rounded-full overflow-hidden">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`flex-1 transition-all duration-300 ${
                    idx < strength ? strengthColors[strength - 1] : "bg-transparent"
                  }`}
                />
              ))}
            </div>
            <p className="text-[10px] text-right text-slate-400 font-medium">
              Strength: {strength > 0 ? strengthLabels[strength - 1] : "Too short"}
            </p>
          </div>
        )}

        <Input
          label="Confirm Password"
          type={showPassword ? "text" : "password"}
          placeholder="Repeat password"
          value={formData.confirm_password}
          onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
          icon={Lock}
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={loading}
          icon={UserPlus}
          className="w-full mt-2"
        >
          Register & Start Coding
        </Button>
      </form>

      <div className="text-center text-xs text-slate-400">
        Already registered?{" "}
        <Link to="/login" className="text-arena-cyan hover:underline font-semibold">
          Sign In
        </Link>
      </div>
    </div>
  );
}
