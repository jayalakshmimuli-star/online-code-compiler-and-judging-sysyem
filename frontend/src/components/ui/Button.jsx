import Spinner from "./Spinner";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon: Icon = null,
  className = "",
  type = "button",
  ...props
}) {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-navy-950 disabled:opacity-50 disabled:cursor-not-allowed select-none";

  const variants = {
    primary: "bg-arena-purple hover:bg-purple-600 text-white shadow-lg shadow-purple-600/20 focus:ring-arena-purple border border-purple-500/30",
    secondary: "bg-navy-800 hover:bg-navy-750 text-slate-200 border border-navy-700 hover:border-navy-600 focus:ring-slate-500",
    cyan: "bg-arena-cyan hover:bg-cyan-500 text-navy-950 font-semibold shadow-lg shadow-cyan-500/20 focus:ring-arena-cyan",
    danger: "bg-arena-red hover:bg-red-600 text-white shadow-lg shadow-red-600/20 focus:ring-arena-red",
    success: "bg-arena-green hover:bg-emerald-600 text-white shadow-lg shadow-green-600/20 focus:ring-arena-green",
    ghost: "bg-transparent hover:bg-navy-800 text-slate-300 hover:text-white focus:ring-slate-400",
    outline: "border border-arena-purple/50 text-purple-300 hover:bg-arena-purple/10 focus:ring-arena-purple"
  };

  const sizes = {
    sm: "text-xs px-2.5 py-1.5 gap-1.5",
    md: "text-sm px-4 py-2 gap-2",
    lg: "text-base px-6 py-2.5 gap-2.5"
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Spinner size="sm" className="mr-1" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
