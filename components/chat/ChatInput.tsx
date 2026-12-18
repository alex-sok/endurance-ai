"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSubmit: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function ChatInput({ onSubmit, placeholder, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  }

  const canSubmit = value.trim().length > 0 && !disabled;

  return (
    <div data-chat-input="" className="relative flex items-center gap-3 rounded-lg border border-stone-400 px-3 py-2 transition-colors duration-150 focus-within:border-stone-900">
      <textarea
        ref={textareaRef}
        aria-label="Message"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder ?? "Ask anything…"}
        disabled={disabled}
        rows={1}
        className={cn(
          "min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-base text-stone-900 placeholder:text-stone-500 leading-relaxed min-h-[1.5rem] max-h-40",
          disabled && "opacity-40 cursor-not-allowed"
        )}
      />
      <button
        type="button"
        aria-label="Send message"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={cn(
          "shrink-0 size-11 flex items-center justify-center rounded-md transition-colors duration-150",
          canSubmit
            ? "bg-stone-900 text-stone-50 hover:bg-stone-800 motion-safe:active:scale-95 cursor-pointer"
            : "bg-stone-100 text-stone-500 cursor-not-allowed"
        )}
      >
        <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
