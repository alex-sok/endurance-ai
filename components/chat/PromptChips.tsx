"use client";

import { INITIAL_PROMPTS } from "@/lib/conversation";

interface PromptChipsProps {
  onSelect: (label: string, nodeId: string) => void;
}

export function PromptChips({ onSelect }: PromptChipsProps) {
  return (
    <div
      data-chat-prompts=""
      role="group"
      aria-label="Suggested questions"
      className="flex flex-wrap gap-2"
    >
      {INITIAL_PROMPTS.map(prompt => (
        <button
          key={prompt.nodeId}
          type="button"
          onClick={() => onSelect(prompt.label, prompt.nodeId)}
          className="min-h-11 px-3 py-2 text-sm leading-snug text-stone-900 border border-stone-300 rounded-md hover:bg-stone-100 active:bg-stone-200 transition-colors duration-150 cursor-pointer select-none"
        >
          {prompt.label}
        </button>
      ))}
    </div>
  );
}
