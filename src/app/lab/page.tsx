"use client";

import { useState, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { PromptEditor } from "@/components/PromptEditor";
import { AIResponse } from "@/components/AIResponse";
import { AppHeader } from "@/components/AppHeader";

export default function LabPage() {
  const { data: session } = useSession();
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const startStreaming = useCallback(async (promptText: string) => {
    setIsLoading(true);
    setResponse("");

    try {
      const res = await fetch("/api/ai/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: promptText }),
      });

      if (!res.ok) {
        throw new Error("Erro ao gerar resposta");
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error("No reader available");
      }

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        accumulated += chunk;
        setResponse(accumulated);
      }
    } catch (error) {
      console.error("Streaming error:", error);
      setResponse("Erro ao gerar resposta. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handlePromptChange = useCallback(
    (value: string) => {
      setPrompt(value);

      // Clear previous timer
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // Set new timer for debounced streaming
      debounceTimer.current = setTimeout(() => {
        if (value.trim()) {
          startStreaming(value);
        } else {
          setResponse("");
        }
      }, 300);
    },
    [startStreaming]
  );

  const handleSave = async () => {
    if (!prompt.trim()) {
      setSaveMessage("Escreva um prompt antes de salvar");
      return;
    }

    setIsSaving(true);
    setSaveMessage("");

    try {
      // First, categorize the prompt
      const categorizeRes = await fetch("/api/ai/categorize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      let categories = {
        category: "Geral",
        taskType: "Geral",
        complexity: "Intermediário",
        technique: "outro",
      };

      if (categorizeRes.ok) {
        categories = await categorizeRes.json();
      }

      // Then, save the prompt
      const saveRes = await fetch("/api/prompts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: prompt,
          response,
          ...categories,
        }),
      });

      if (saveRes.ok) {
        setSaveMessage("Prompt salvo com sucesso!");
        setTimeout(() => setSaveMessage(""), 3000);
      } else {
        setSaveMessage("Erro ao salvar prompt");
      }
    } catch {
      setSaveMessage("Erro ao salvar prompt");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="pl-page">
      <AppHeader
        title="PromptLab"
        links={[
          { href: "/lab", label: "Laboratório" },
          { href: "/banco", label: "Banco de Prompts" },
          ...(session?.user?.role === "ADMIN"
            ? [{ href: "/admin", label: "Admin" }]
            : []),
        ]}
        userName={session?.user?.name}
      />

      <main className="pl-shell py-8">
        <section className="pl-surface p-4 sm:p-6">
          <div className="mb-4 border-b border-[var(--border-color)] pb-3">
            <p className="text-sm text-[var(--muted-foreground)]">
              Escreva o prompt à esquerda e acompanhe a resposta em tempo real.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            <PromptEditor value={prompt} onChange={handlePromptChange} />
            <AIResponse content={response} isLoading={isLoading} />
          </div>
        </section>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={handleSave}
            disabled={isSaving || !prompt.trim()}
            className="pl-button-primary px-6 py-2.5 font-medium"
          >
            {isSaving ? "Salvando..." : "Salvar no Banco de Prompts"}
          </button>

          {saveMessage && (
            <span
              className={`pl-fade-in rounded-md border px-3 py-2 text-sm ${
                saveMessage.includes("sucesso")
                  ? "border-[#b7dfbe] bg-[var(--success-surface)] text-[var(--success-text)]"
                  : "border-[#f4c7c3] bg-[var(--danger-surface)] text-[var(--danger-text)]"
              }`}
            >
              {saveMessage}
            </span>
          )}
        </div>
      </main>
    </div>
  );
}
