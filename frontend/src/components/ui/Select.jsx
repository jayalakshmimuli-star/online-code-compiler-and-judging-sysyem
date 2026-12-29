export default function Select({
  label,
  options = [],
  error,
  className = "",
  id,
  ...props
}) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`block w-full rounded-lg bg-navy-850 border ${
          error
            ? "border-arena-red focus:border-red-500 focus:ring-red-500/20"
            : "border-navy-700 focus:border-arena-purple focus:ring-purple-500/20"
        } text-slate-100 text-sm px-3.5 py-2.5 transition-all duration-200 focus:outline-none focus:ring-2 ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-navy-900 text-slate-200">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-arena-red font-medium">{error}</p>}
    </div>
  );
}
