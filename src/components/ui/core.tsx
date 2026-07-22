export function Button({ className, variant = 'primary', size = 'default', ...props }: any) {
  const base = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50";
  const variants = {
    primary: "bg-accent text-white hover:bg-accent-hover shadow-sm",
    secondary: "bg-bg-elevated text-text-primary hover:bg-bg-higher border border-border",
    ghost: "hover:bg-bg-elevated text-text-secondary hover:text-text-primary",
    buy: "bg-trade-green text-white hover:opacity-90 shadow-sm",
    sell: "bg-trade-red text-white hover:opacity-90 shadow-sm",
    danger: "bg-trade-red/10 text-trade-red hover:bg-trade-red/20",
  };
  const sizes = {
    default: "h-9 px-4 py-2",
    sm: "h-8 rounded-md px-3 text-xs",
    icon: "h-9 w-9",
  };
  const vClass = variants[variant as keyof typeof variants] || variants.primary;
  const sClass = sizes[size as keyof typeof sizes] || sizes.default;
  return <button className={`${base} ${vClass} ${sClass} ${className || ''}`} {...props} />;
}

export function Input({ className, ...props }: any) {
  return <input className={`flex h-9 w-full rounded-md border border-border bg-bg-elevated px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 font-mono ${className || ''}`} {...props} />;
}

export function Card({ className, children }: any) {
  return <div className={`rounded-lg border border-border bg-bg-base text-text-primary shadow-sm ${className || ''}`}>{children}</div>;
}

export function Badge({ className, variant = 'default', children }: any) {
  const base = "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";
  const variants = {
    default: "border border-transparent bg-accent text-white",
    secondary: "border border-border bg-bg-elevated text-text-secondary",
    outline: "border border-border text-text-primary",
    green: "border border-transparent bg-trade-green/10 text-trade-green",
    red: "border border-transparent bg-trade-red/10 text-trade-red",
  };
  const vClass = variants[variant as keyof typeof variants] || variants.default;
  return <div className={`${base} ${vClass} ${className || ''}`}>{children}</div>;
}
