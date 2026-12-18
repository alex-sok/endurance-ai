import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * UnderlineField — borderless input/textarea with a bottom rule only.
 * Used consistently in all forms (admin, portal password gate).
 *
 * Accepts an optional label (associated with the input) and hint.
 * Pass `as="textarea"` for multiline. All other props forward to the element.
 *
 * Change the underline color, font size, or placeholder once here.
 *
 * Usage:
 *   <UnderlineField label="Client Name" hint="Full display name" placeholder="Acme Corp" />
 *   <UnderlineField as="textarea" label="Overview" className="h-20 resize-none" />
 */

type BaseProps = {
  label?: string;
  hint?: string;
  error?: string;
  className?: string;
};

type InputProps  = BaseProps & { as?: "input"    } & React.InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = BaseProps & { as: "textarea" } & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function UnderlineField(props: InputProps | TextareaProps) {
  const { label, hint, error, className, as: Tag = "input", ...rest } = props;

  const uniqueId = useId();
  const id = rest.id ?? uniqueId;
  const descriptions = [
    rest["aria-describedby"],
    hint && id + "-hint",
    error && id + "-error",
  ].filter(Boolean).join(" ") || undefined;
  const attributes = { id, "aria-describedby": descriptions, "aria-invalid": error ? true : rest["aria-invalid"] };

  const baseClass = cn(
    "w-full min-h-11 bg-transparent py-2 text-base text-ink",
    "placeholder:text-muted-ash",
    "border-b border-muted-ash focus:border-ink",
    "transition-colors duration-150",
    error && "border-b-destructive",
    className
  );

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      {hint && <p id={id + "-hint"} className="text-sm text-muted-ash">{hint}</p>}

      {Tag === "textarea" ? (
        <textarea
          className={baseClass}
          {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          {...attributes}
        />
      ) : (
        <input
          className={baseClass}
          {...(rest as React.InputHTMLAttributes<HTMLInputElement>)}
          {...attributes}
        />
      )}

      {error && <p id={id + "-error"} role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
