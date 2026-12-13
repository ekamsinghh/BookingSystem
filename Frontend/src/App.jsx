
import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { Toaster } from "react-hot-toast";
import AppLayout from "./components/layout/AppLayout";
import Loader from "./components/ui/Loader";

const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const EventDetailsPage = lazy(() => import("./pages/EventDetailsPage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#171717",
              color: "#F5F3F0",
              borderRadius: "12px",
              fontSize: "13px",
            },
          }}
        />

        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-pulse-paper">
              <Loader />
            </div>
          }
        >
          <Routes>
            {/* Authentication pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Public application pages */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/events" replace />} />
              <Route path="/events" element={<EventsPage />} />
              <Route
                path="/events/:eventId"
                element={<EventDetailsPage />}
              />

              {/* Routes requiring authentication */}
              <Route element={<ProtectedRoute />}>
                <Route
                  path="/dashboard"
                  element={<DashboardPage />}
                />
              </Route>

              {/* Admin-only routes */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={["admin", "ADMIN"]} />
                }
              >
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/events" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
