import { cn } from "@/lib/utils";

// Shared portal and administration controls.
const variants = {
  primary:     "bg-ink text-bone hover:bg-ink/90 border-transparent",
  signal:      "text-signal border border-signal hover:bg-signal/5 bg-transparent",
  outline:     "text-ink border border-surface hover:bg-surface bg-transparent",
  ghost:       "text-muted-ash hover:text-ink hover:bg-surface border-transparent bg-transparent",
  /** For use on dark backgrounds — bone fill, inkwell text */
  light:       "bg-bone text-ink hover:bg-white border-transparent",
  /** For use on dark backgrounds — bone outline */
  "ghost-light": "text-bone/80 border border-bone/40 hover:text-bone hover:border-bone/70 bg-transparent",
} as const;

type Variant = keyof typeof variants;

type BtnProps<T extends "button" | "a"> = {
  variant?: Variant;
  as?: T;
  className?: string;
  children?: React.ReactNode;
} & (T extends "a"
  ? React.AnchorHTMLAttributes<HTMLAnchorElement>
  : React.ButtonHTMLAttributes<HTMLButtonElement>);

export function Btn<T extends "button" | "a" = "button">({
  variant = "primary",
  as,
  className,
  children,
  ...props
}: BtnProps<T>) {
  const Tag = (as ?? "button") as React.ElementType;

  return (
    <Tag
      className={cn(
        // Base
        "inline-flex items-center justify-center shrink-0",
        "min-h-11 rounded-lg px-4 py-2 text-sm font-medium",
        "transition-colors motion-reduce:transition-none duration-150",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        "focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
