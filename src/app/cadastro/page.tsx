"use client";

import { Suspense } from "react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

function CadastroForm() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  useEffect(() => {
    if (!token) {
      return;
    }

    fetch(`/api/invites/${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setEmail(data.email);
        }
      })
      .catch(() => {
        setError("Erro ao validar convite");
      });
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/invites/${token}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Erro ao criar conta");
        return;
      }

      // Auto-login after registration
      const result = await signIn("credentials", {
        email: data.email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Conta criada, mas houve erro ao fazer login automático");
      } else {
        router.push("/lab");
      }
    } catch {
      setError("Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pl-page flex items-center justify-center px-4">
      <div className="pl-panel w-full max-w-md space-y-8 p-8">
        <div>
          <h1 className="text-center text-3xl font-semibold text-[var(--foreground)]">
            PromptLab
          </h1>
          <p className="mt-2 text-center text-sm text-[var(--muted-foreground)]">
            Crie sua conta para começar a aprender
          </p>
        </div>

        {error && (
          <div className="pl-alert-error p-3 text-sm">
            {error}
          </div>
        )}

        {!token && !error && (
          <div className="pl-alert-error p-3 text-sm">
            Token de convite não fornecido
          </div>
        )}

        {email && (
          <div className="pl-surface p-3 text-sm text-[var(--foreground)]">
            Convite para: <strong>{email}</strong>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-[var(--foreground)]"
            >
              Nome completo
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-field mt-1 block w-full px-3 py-2"
              placeholder="Seu nome"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[var(--foreground)]"
            >
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-field mt-1 block w-full px-3 py-2"
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-[var(--foreground)]"
            >
              Confirmar senha
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-field mt-1 block w-full px-3 py-2"
              placeholder="Repita a senha"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !email}
            className="pl-button-primary flex w-full justify-center px-4 py-2 text-sm font-medium"
          >
            {loading ? "Criando conta..." : "Criar conta"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function CadastroPage() {
  return (
    <Suspense
      fallback={
        <div className="pl-page flex min-h-screen items-center justify-center">
          <p className="text-[var(--muted-foreground)]">Carregando...</p>
        </div>
      }
    >
      <CadastroForm />
    </Suspense>
  );
}
