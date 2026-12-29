export default function Spinner({ size = "md", className = "" }) {
  const sizes = {
    xs: "w-3 h-3 border",
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-10 h-10 border-3",
    xl: "w-16 h-16 border-4"
  };

  return (
    <div
      className={`${sizes[size] || sizes.md} border-arena-purple border-t-transparent rounded-full animate-spin inline-block ${className}`}
      role="status"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}
