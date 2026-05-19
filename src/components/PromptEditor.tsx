"use client";

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function PromptEditor({ value, onChange }: PromptEditorProps) {
  return (
    <div className="flex flex-col h-full">
      <label className="mb-2 text-sm font-medium text-[var(--muted-foreground)]">
        Seu Prompt
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Escreva seu prompt aqui..."
        className="pl-field h-full min-h-[340px] resize-none p-4 leading-6"
      />
    </div>
  );
}
