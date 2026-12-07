
function Textarea({
  label,
  name,
  value,
  onChange,
  placeholder = "Enter your message...",
  rows = 4,
  error,
  required = false,
  disabled = false,
  maxLength,
  className = "",
  ...props
}) {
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

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        className={`
          w-full resize-y rounded-lg border bg-white
          px-3 py-2.5 text-sm text-slate-800
          placeholder:text-slate-400 outline-none transition
          focus:border-primary-500 focus:ring-2
          focus:ring-primary-500/10
          disabled:cursor-not-allowed disabled:bg-slate-100
          ${
            error
              ? "border-red-400"
              : "border-slate-200"
          }
          ${className}
        `}
        {...props}
      />

      {error && (
        <p className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      {maxLength && (
        <p className="text-right text-xs text-slate-400">
          {value?.length || 0}/{maxLength}
        </p>
      )}
    </div>
  );
}

export default Textarea;
