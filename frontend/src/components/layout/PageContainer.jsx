
function PageContainer({
  children,
  className = "",
  size = "default",
}) {
  const sizes = {
    default: "max-w-[1600px]",
    wide: "max-w-[1800px]",
    narrow: "max-w-5xl",
    full: "max-w-none",
  };

  return (
    <div
      className={`
        mx-auto w-full px-4 py-6
        sm:px-6 lg:px-8
        ${sizes[size] || sizes.default}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export default PageContainer;
