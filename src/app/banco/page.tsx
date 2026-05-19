"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { PromptCard, type PromptCardData } from "@/components/PromptCard";
import { SearchBar } from "@/components/SearchBar";
import { CategoryFilter } from "@/components/CategoryFilter";
import { AppHeader } from "@/components/AppHeader";

interface PromptsApiResponse {
  prompts: PromptCardData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function BancoPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [prompts, setPrompts] = useState<PromptCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (selectedCategories.length > 0)
        params.set("categories", selectedCategories.join(","));
      params.set("page", page.toString());
      params.set("limit", "20");

      const res = await fetch(`/api/prompts?${params}`);
      const data = (await res.json()) as PromptsApiResponse;

      if (res.ok) {
        setPrompts(data.prompts);
        setTotalPages(data.pagination.pages);

        // Extract unique categories
        const uniqueCategories = [
          ...new Set(data.prompts.map((p) => p.category)),
        ] as string[];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error("Error fetching prompts:", error);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategories, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPrompts();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchPrompts]);

  const handlePromptClick = (prompt: PromptCardData) => {
    // Navigate to lab with prompt content
    router.push(`/lab?prompt=${encodeURIComponent(prompt.content)}`);
  };

  return (
    <div className="pl-page">
      <AppHeader
        title="Banco de Prompts"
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
        <div className="pl-surface mb-6 space-y-4 p-4 sm:p-5">
          <SearchBar onSearch={setSearch} />
          <CategoryFilter
            categories={categories}
            selectedCategories={selectedCategories}
            onFilterChange={setSelectedCategories}
          />
        </div>

        {loading ? (
          <div className="pl-surface py-12 text-center">
            <p className="text-[var(--muted-foreground)]">Carregando prompts...</p>
          </div>
        ) : prompts.length === 0 ? (
          <div className="pl-surface py-12 text-center">
            <p className="text-[var(--muted-foreground)]">Nenhum prompt encontrado</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {prompts.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  onClick={handlePromptClick}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="pl-button-secondary px-4 py-2 disabled:opacity-50"
                >
                  Anterior
                </button>
                <span className="px-4 py-2 text-sm text-[var(--muted-foreground)]">
                  {page} de {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="pl-button-secondary px-4 py-2 disabled:opacity-50"
                >
                  Próxima
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
