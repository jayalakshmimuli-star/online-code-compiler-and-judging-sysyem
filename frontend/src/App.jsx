import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

// Layouts
import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";
import AdminLayout from "./layouts/AdminLayout";

// Auth Protected Routes
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminRoute from "./components/auth/AdminRoute";

// Public & User Pages
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProblemsPage from "./pages/ProblemsPage";
import ProblemWorkspacePage from "./pages/ProblemWorkspacePage";
import SubmissionsPage from "./pages/SubmissionsPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import ContestsPage from "./pages/ContestsPage";
import ContestDetailPage from "./pages/ContestDetailPage";
import ProfilePage from "./pages/ProfilePage";

// Admin Pages
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminProblemsPage from "./pages/admin/AdminProblemsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminContestsPage from "./pages/admin/AdminContestsPage";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: "#0d1117",
                color: "#f1f5f9",
                border: "1px solid #1f2937",
                fontSize: "13px"
              },
              success: {
                iconTheme: { primary: "#10b981", secondary: "#0d1117" }
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#0d1117" }
              }
            }}
          />
          <Routes>
            {/* Landing & Public Pages inside MainLayout */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/problems" element={<ProblemsPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/contests" element={<ContestsPage />} />
              <Route path="/contests/:contestId" element={<ContestDetailPage />} />
              <Route path="/profile/:username" element={<ProfilePage />} />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/submissions"
                element={
                  <ProtectedRoute>
                    <SubmissionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Problem Workspace (Full-screen dedicated coding environment) */}
            <Route
              path="/problems/:problemId"
              element={<ProblemWorkspacePage />}
            />

            {/* Auth Layout Pages */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/problems" element={<AdminProblemsPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/contests" element={<AdminContestsPage />} />
            </Route>

            {/* Catch-all 404 redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
