import { cn } from "@/lib/utils";

interface Props {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  as?: "span" | "p" | "div" | "label";
}

// Short field and status labels in the portal tools.
export function MonoLabel({ children, className, style, as: Tag = "span" }: Props) {
  return (
    <Tag
      className={cn(
        "text-sm font-medium text-muted-ash",
        className
      )}
      style={style}
    >
      {children}
    </Tag>
  );
}
