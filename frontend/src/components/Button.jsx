export default function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  block = false,
  className = '',
  disabled,
  children,
  ...rest
}) {
  const classes = ['btn', `btn-${variant}`, `btn-${size}`, block && 'btn-block', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button
      type={rest.type ?? 'button'}
      className={classes}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
