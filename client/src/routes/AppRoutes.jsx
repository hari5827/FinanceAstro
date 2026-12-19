
import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";
import Dashboard from "../pages/Dashboard";
import CreditReports from "../pages/CreditReports";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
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
      </Routes>
    </BrowserRouter>
  );
}
