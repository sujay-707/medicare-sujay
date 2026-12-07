
import {
  cloneElement,
  createElement,
  isValidElement,
} from "react";

function Input({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  leftIcon,
  rightElement,
  className = "",
  ...props
}) {
  const iconClassName =
    "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400";

  // Support both:
  // leftIcon={Search}
  // leftIcon={<Search size={17} />}
  const renderedLeftIcon = isValidElement(leftIcon)
    ? cloneElement(leftIcon, {
        size: 18,
        className: [
          leftIcon.props.className,
          iconClassName,
        ]
          .filter(Boolean)
          .join(" "),
      })
    : leftIcon
      ? createElement(leftIcon, {
          size: 18,
          className: iconClassName,
        })
      : null;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
          {required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </label>
      )}

      <div className="relative">
        {renderedLeftIcon}

        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={`
            w-full rounded-lg border bg-white px-3 py-2.5
            text-sm text-slate-800 placeholder:text-slate-400
            outline-none transition-all
            focus:border-primary-500 focus:ring-2
            focus:ring-primary-500/10
            disabled:cursor-not-allowed disabled:bg-slate-100
            ${leftIcon ? "pl-10" : ""}
            ${rightElement ? "pr-10" : ""}
            ${
              error
                ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                : "border-slate-200"
            }
            ${className}
          `}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
