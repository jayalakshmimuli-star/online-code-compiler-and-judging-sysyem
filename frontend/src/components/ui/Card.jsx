export default function Card({
  children,
  className = "",
  hover = false,
  padding = true,
  ...props
}) {
  return (
    <div
      className={`bg-navy-900 border border-navy-800 rounded-xl transition-all duration-200 ${
        hover ? "hover:border-navy-700 hover:shadow-xl hover:shadow-purple-950/10" : ""
      } ${padding ? "p-5" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
