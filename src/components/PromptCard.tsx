"use client";

export interface PromptCardData {
  id: string;
  content: string;
  category: string;
  taskType: string;
  complexity: string;
  technique: string;
  author: { name: string | null };
  createdAt: Date | string;
}

interface PromptCardProps {
  prompt: PromptCardData;
  onClick: (prompt: PromptCardData) => void;
}

export function PromptCard({ prompt, onClick }: PromptCardProps) {
  return (
    <button
      onClick={() => onClick(prompt)}
      className="pl-interactive-card w-full rounded-lg border border-[var(--border-color)] bg-white p-4 text-left"
    >
      <p className="mb-2 line-clamp-2 font-medium text-[var(--foreground)]">
        {prompt.content}
      </p>

      <div className="mb-3 flex flex-wrap gap-2">
        <span className="rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--foreground)]">
          {prompt.category}
        </span>
        <span className="rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--foreground)]">
          {prompt.taskType}
        </span>
        <span className="rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--foreground)]">
          {prompt.complexity}
        </span>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-sm text-[var(--muted-foreground)]">
        <span>{prompt.author.name || "Anônimo"}</span>
        <span>
          {new Date(prompt.createdAt).toLocaleDateString("pt-BR")}
        </span>
      </div>
    </button>
  );
}
