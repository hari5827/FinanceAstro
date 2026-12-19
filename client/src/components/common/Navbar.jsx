
import {
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Bell,
  Search,
} from "lucide-react";

import ThemeToggle from "./ThemeToggle";

export default function Navbar({
  onMenuClick,
  onCollapse,
  collapsed,
}) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-[#0B1224]/85 sm:px-8">

      {/* Left Section */}
      <div className="flex items-center gap-4">

        {/* Mobile Menu */}
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        {/* Desktop Sidebar Toggle */}
        <button
          onClick={onCollapse}
          className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F1B3D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:block"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>

        {/* Page Heading */}
        <div>
          <h2 className="font-semibold text-[#0F1B3D] dark:text-white">
            Dashboard
          </h2>

          <p className="hidden text-xs text-slate-400 sm:block">
            Your financial overview
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">

        <button
          aria-label="Search"
          className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Search size={19} />
        </button>

        <button
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400" />
        </button>

        <ThemeToggle />

        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#0F1B3D] text-sm font-semibold text-white sm:flex">
          U
        </div>

      </div>
    </header>
  );
}
