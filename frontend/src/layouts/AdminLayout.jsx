import { Outlet, Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, Users, Trophy, Shield,
  ArrowLeft, Code2
} from "lucide-react";

export default function AdminLayout() {
  const location = useLocation();

  const links = [
    { name: "Overview & Analytics", path: "/admin", icon: LayoutDashboard },
    { name: "Problem Management", path: "/admin/problems", icon: BookOpen },
    { name: "User Accounts", path: "/admin/users", icon: Users },
    { name: "Contests", path: "/admin/contests", icon: Trophy }
  ];

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-navy-900 border-r border-navy-800 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-arena-purple flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">Admin Control</h2>
              <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">
                Superuser Portal
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-arena-purple text-white shadow-lg shadow-purple-600/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-navy-850"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-navy-800 mt-6">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Arena
          </Link>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
