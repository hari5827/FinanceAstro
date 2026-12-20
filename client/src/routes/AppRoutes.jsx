
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";
import Dashboard from "../pages/Dashboard";
import CreditReports from "../pages/CreditReports";
import Settings from "../pages/Settings";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ProtectedRoute from "../components/common/ProtectedRoute";
import Insights from "../pages/Insights";
import Reminders from "../pages/Reminders";
import Progress from "../pages/Progress";
import CreditAcademy from "../pages/CreditAcademy";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            }
          />

          <Route
            path="/reports"
            element={
              <DashboardLayout>
                <CreditReports />
              </DashboardLayout>
            }
          />

          <Route
            path="/insights"
            element={
              <DashboardLayout>
                <Insights />
              </DashboardLayout>
            }
          />

          <Route
            path="/academy"
            element={
              <DashboardLayout>
                <CreditAcademy />
              </DashboardLayout>
            }
          />

          <Route
            path="/reminders"
            element={
              <DashboardLayout>
                <Reminders />
              </DashboardLayout>
            }
          />

          <Route
            path="/progress"
            element={
              <DashboardLayout>
                <Progress />
              </DashboardLayout>
            }
          />

          <Route
            path="/settings"
            element={
              <DashboardLayout>
                <Settings />
              </DashboardLayout>
            }
          />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
