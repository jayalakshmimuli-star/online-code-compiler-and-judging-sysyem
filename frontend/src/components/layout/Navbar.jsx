import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Code2, Flame, Trophy, Terminal, User, LogOut, Shield,
  Sun, Moon, Menu, X, ChevronDown, Sparkles
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navLinks = [
    { name: "Problems", path: "/problems", icon: Code2 },
    { name: "Contests", path: "/contests", icon: Trophy },
    { name: "Submissions", path: "/submissions", icon: Terminal },
    { name: "Leaderboard", path: "/leaderboard", icon: Flame }
  ];

  return (
    <nav className="sticky top-0 z-40 bg-navy-950/90 backdrop-blur-md border-b border-navy-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-arena-purple via-arena-blue to-arena-cyan flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-arena-cyan bg-clip-text text-transparent">
                CodeArena
              </span>
            </Link>

            {/* Desktop Navigation */}
            {user && (
              <div className="hidden md:flex items-center gap-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname.startsWith(link.path);
                  return (
                    <Link
                      key={link.name}
                      to={link.path}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-navy-850 text-arena-cyan border border-cyan-500/20"
                          : "text-slate-300 hover:text-white hover:bg-navy-900"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {link.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-navy-900 transition-colors"
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                {/* User XP Badge */}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-850 border border-purple-500/20 text-xs font-semibold text-purple-300">
                  <Sparkles className="w-3.5 h-3.5 text-arena-purple" />
                  <span>{user.total_xp || 0} XP</span>
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdown(!profileDropdown)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-navy-900 transition-colors border border-transparent hover:border-navy-700"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-arena-purple to-arena-blue flex items-center justify-center text-white text-xs font-bold">
                      {user.username ? user.username.charAt(0).toUpperCase() : "U"}
                    </div>
                    <span className="hidden sm:inline text-sm font-medium text-slate-200">
                      {user.username}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {profileDropdown && (
                    <div
                      className="absolute right-0 mt-2 w-56 rounded-xl bg-navy-900 border border-navy-700 shadow-2xl py-2 z-50 animate-fade-in"
                      onMouseLeave={() => setProfileDropdown(false)}
                    >
                      <div className="px-4 py-2 border-b border-navy-800">
                        <p className="text-xs text-slate-400">Signed in as</p>
                        <p className="text-sm font-semibold text-slate-100 truncate">
                          {user.email}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-[11px] font-bold text-arena-cyan uppercase tracking-wider">
                            {user.user_rank || "Novice"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            • Streak: {user.current_streak || 0}d
                          </span>
                        </div>
                      </div>

                      <Link
                        to="/dashboard"
                        onClick={() => setProfileDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-navy-800 transition-colors"
                      >
                        <Flame className="w-4 h-4 text-arena-purple" />
                        Dashboard
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setProfileDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-navy-800 transition-colors"
                      >
                        <User className="w-4 h-4 text-arena-blue" />
                        My Profile
                      </Link>

                      {user.role === "admin" && (
                        <Link
                          to="/admin"
                          onClick={() => setProfileDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-amber-300 hover:text-amber-200 hover:bg-navy-800 transition-colors"
                        >
                          <Shield className="w-4 h-4 text-amber-400" />
                          Admin Panel
                        </Link>
                      )}

                      <div className="border-t border-navy-800 my-1"></div>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-arena-purple hover:bg-purple-600 text-white shadow-lg shadow-purple-600/20 transition-all"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            {user && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-navy-900"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && user && (
        <div className="md:hidden border-b border-navy-800 bg-navy-950 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-navy-900 hover:text-white"
              >
                <Icon className="w-4 h-4" />
                {link.name}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
