"use client";

interface AIResponseProps {
  content: string;
  isLoading: boolean;
}

export function AIResponse({ content, isLoading }: AIResponseProps) {
  return (
    <div className="flex flex-col h-full">
      <label className="mb-2 text-sm font-medium text-[var(--muted-foreground)]">
        Resposta da IA
      </label>
      <div className="pl-field flex-1 min-h-[340px] overflow-auto p-4 bg-white">
        {!content && !isLoading && (
          <p className="italic text-[var(--muted-foreground)]">Aguardando prompt...</p>
        )}
        {content && <p className="whitespace-pre-wrap">{content}</p>}
        {isLoading && (
          <p className="pl-loading-dots mt-2 text-[var(--accent-color)]">
            Gerando resposta...
          </p>
        )}
      </div>
    </div>
  );
}
