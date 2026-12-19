
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="
        flex items-center justify-center
        rounded-xl p-2.5
        border border-slate-200
        bg-white text-slate-700
        transition-all duration-200
        hover:bg-slate-100 hover:text-indigo-600
        dark:border-slate-700
        dark:bg-slate-800 dark:text-yellow-300
        dark:hover:bg-slate-700
        dark:hover:text-yellow-200
      "
    >
      {theme === "light" ? (
        <Moon size={19} />
      ) : (
        <Sun size={19} />
      )}
    </button>
  );
}
