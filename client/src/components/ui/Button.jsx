
const variants = {
  primary: "bg-[#0F1B3D] text-white hover:bg-[#243462]",
  secondary: "bg-[#34D399] text-[#0F1B3D] hover:bg-[#6EE7B7]",
  outline:
    "border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
