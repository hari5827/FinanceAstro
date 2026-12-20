
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Lightbulb,
  BookOpen,
  Bell,
  TrendingUp,
  Settings,
  X,
} from "lucide-react";

import logo from "../../assets/FinanceAstro-logo.svg";
import icon from "../../assets/FinanceAstro-icon.svg";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Credit Reports", path: "/reports", icon: FileText },
  { name: "Insights", path: "/insights", icon: Lightbulb },
  { name: "Credit Academy", path: "/academy", icon: BookOpen },
  { name: "Reminders", path: "/reminders", icon: Bell },
  { name: "Progress", path: "/progress", icon: TrendingUp },
];

export default function Sidebar({
  open,
  onClose,
  collapsed = false,
}) {
  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          border-r border-slate-200 bg-white
          transition-all duration-300 ease-in-out
          dark:border-slate-800 dark:bg-[#0F1B3D]
          ${collapsed ? "w-20" : "w-64"}
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div
          className={`flex h-20 items-center border-b border-slate-100 dark:border-slate-800 ${
            collapsed ? "justify-center px-2" : "justify-between px-6"
          }`}
        >
          <img
            src={collapsed ? icon : logo}
            alt="FinanceAstro"
            className={
              collapsed
                ? "h-10 w-10 object-contain"
                : "h-10 max-w-[175px] object-contain"
            }
          />

          {!collapsed && (
            <button
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto p-3">
          {!collapsed && (
            <p className="mb-4 px-3 pt-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
              Workspace
            </p>
          )}

          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={onClose}
              title={collapsed ? name : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl py-3 text-sm font-medium transition-all duration-200 ${
                  collapsed ? "justify-center px-2" : "px-4"
                } ${
                  isActive
                    ? "bg-[#0F1B3D] text-white shadow-lg shadow-slate-900/10 dark:bg-emerald-400 dark:text-[#0F1B3D]"
                    : "text-slate-500 hover:bg-slate-100 hover:text-[#0F1B3D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`
              }
            >
              <Icon size={20} strokeWidth={1.8} />

              {!collapsed && <span>{name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Settings */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          <NavLink
            to="/settings"
            onClick={onClose}
            title={collapsed ? "Settings" : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl py-3 text-sm transition ${
                collapsed ? "justify-center px-2" : "px-4"
              } ${
                isActive
                  ? "bg-slate-100 text-[#0F1B3D] dark:bg-slate-800 dark:text-white"
                  : "text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`
            }
          >
            <Settings size={20} />

            {!collapsed && <span>Settings</span>}
          </NavLink>
        </div>
      </aside>
    </>
  );
}
