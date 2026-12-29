export default function Input({
  label,
  error,
  hint,
  icon: Icon = null,
  className = "",
  id,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          {label}
        </label>
      )}
      <div className="relative rounded-lg shadow-sm">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          id={inputId}
          className={`block w-full rounded-lg bg-navy-850 border ${
            error
              ? "border-arena-red focus:border-red-500 focus:ring-red-500/20"
              : "border-navy-700 focus:border-arena-purple focus:ring-purple-500/20"
          } text-slate-100 placeholder-slate-500 text-sm px-3.5 py-2.5 transition-all duration-200 focus:outline-none focus:ring-2 ${
            Icon ? "pl-9" : ""
          } ${className}`}
          {...props}
        />
      </div>
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
      {error && <p className="text-xs text-arena-red font-medium">{error}</p>}
    </div>
  );
}
