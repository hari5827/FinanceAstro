
import { useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/common/Navbar";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
      />

      <div className={`transition-all duration-300 ${collapsed ? "lg:pl-20" : "lg:pl-64"}`}>
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          onCollapse={() => setCollapsed(!collapsed)}
          collapsed={collapsed}
        />

        <main className="p-4 sm:p-8">
          {children}
        </main>
      </div>

    </div>
  );
}

