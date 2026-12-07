
const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
};

function Avatar({
  name = "User",
  src,
  size = "md",
  className = "",
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className={`
        inline-flex shrink-0 items-center justify-center
        overflow-hidden rounded-full
        bg-primary-100 font-semibold text-primary-700
        ${sizes[size] || sizes.md}
        ${className}
      `}
      aria-label={name}
      title={name}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        initials || "U"
      )}
    </div>
  );
}

export default Avatar;
