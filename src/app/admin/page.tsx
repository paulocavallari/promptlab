"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ConfigForm } from "@/components/ConfigForm";
import { InviteManager } from "@/components/InviteManager";
import { AppHeader } from "@/components/AppHeader";

interface AIConfigData {
  baseUrl: string;
  apiKey: string;
  model: string;
}

interface InviteData {
  id: string;
  email: string;
  status: string;
  createdAt: Date;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"config" | "invites">("config");
  const [config, setConfig] = useState<AIConfigData | undefined>(undefined);
  const [invites, setInvites] = useState<InviteData[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [configRes, invitesRes] = await Promise.all([
        fetch("/api/config"),
        fetch("/api/invites"),
      ]);

      if (configRes.ok) {
        const configData = await configRes.json();
        setConfig(configData);
      }

      if (invitesRes.ok) {
        const invitesData = await invitesRes.json();
        setInvites(invitesData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Wait for session to load
    if (status === "loading") return;

    // Redirect if not authenticated
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    // Redirect if not admin
    if (session?.user?.role !== "ADMIN") {
      router.push("/lab");
      return;
    }

    const timer = setTimeout(() => {
      void fetchData();
    }, 0);

    return () => clearTimeout(timer);
  }, [session, status, router, fetchData]);

  // Show loading while session is loading
  if (status === "loading" || loading) {
    return (
      <div className="pl-page flex min-h-screen items-center justify-center">
        <p className="text-[var(--muted-foreground)]">Carregando...</p>
      </div>
    );
  }

  // Redirect if not admin (this will run after session loads)
  if (session?.user?.role !== "ADMIN") {
    return null;
  }

  const handleSaveConfig = async (configData: {
    baseUrl: string;
    apiKey: string;
    model: string;
  }) => {
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(configData),
      });

      if (res.ok) {
        setMessage("Configuração salva com sucesso!");
        fetchData();
      } else {
        setMessage("Erro ao salvar configuração");
      }
    } catch {
      setMessage("Erro ao salvar configuração");
    }

    setTimeout(() => setMessage(""), 3000);
  };

  const handleInvite = async (email: string) => {
    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setMessage("Convite enviado com sucesso!");
        fetchData();
      } else {
        const data = await res.json();
        setMessage(data.error || "Erro ao enviar convite");
      }
    } catch {
      setMessage("Erro ao enviar convite");
    }

    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div className="pl-page">
      <AppHeader
        title="Painel Administrativo"
        links={[
          { href: "/lab", label: "Laboratório" },
          { href: "/banco", label: "Banco de Prompts" },
          { href: "/admin", label: "Admin" },
        ]}
        userName={session?.user?.name}
      />

      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {message && (
          <div
            className={`pl-fade-in mb-4 rounded-md border p-3 ${
              message.includes("sucesso")
                ? "border-[#b7dfbe] bg-[var(--success-surface)] text-[var(--success-text)]"
                : "border-[#f4c7c3] bg-[var(--danger-surface)] text-[var(--danger-text)]"
            }`}
          >
            {message}
          </div>
        )}

        <div className="mb-6 border-b border-[var(--border-color)]">
          <nav className="flex gap-6">
            <button
              onClick={() => setActiveTab("config")}
              className={`border-b-2 px-1 py-3 text-sm font-medium ${
                activeTab === "config"
                  ? "border-[var(--accent-color)] text-[var(--accent-color)]"
                  : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Configurações da IA
            </button>
            <button
              onClick={() => setActiveTab("invites")}
              className={`border-b-2 px-1 py-3 text-sm font-medium ${
                activeTab === "invites"
                  ? "border-[var(--accent-color)] text-[var(--accent-color)]"
                  : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Convites
            </button>
          </nav>
        </div>

        {activeTab === "config" ? (
          <div className="pl-surface p-6">
            <h2 className="mb-4 text-lg font-medium text-[var(--foreground)]">
              Configurações da IA
            </h2>
            <ConfigForm onSave={handleSaveConfig} initialConfig={config} />
          </div>
        ) : (
          <div className="pl-surface p-6">
            <h2 className="mb-4 text-lg font-medium text-[var(--foreground)]">
              Gestão de Convites
            </h2>
            <InviteManager invites={invites} onInvite={handleInvite} />
          </div>
        )}
      </main>
    </div>
  );
}
