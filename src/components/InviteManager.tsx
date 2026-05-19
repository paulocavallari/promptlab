"use client";

import { useState } from "react";

interface InviteManagerProps {
  invites: Array<{
    id: string;
    email: string;
    status: string;
    createdAt: Date | string;
  }>;
  onInvite: (email: string) => void;
}

export function InviteManager({ invites, onInvite }: InviteManagerProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !validateEmail(email)) {
      setError("Email inválido");
      return;
    }

    onInvite(email);
    setEmail("");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="pl-alert-error p-3 text-sm">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-[var(--foreground)]"
          >
            Email do aluno
          </label>
          <input
            id="email"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aluno@escola.com"
            className="pl-field mt-1 block w-full px-3 py-2"
          />
        </div>

        <button
          type="submit"
          className="pl-button-primary px-4 py-2"
        >
          Enviar Convite
        </button>
      </form>

      <div>
        <h3 className="mb-4 text-lg font-medium text-[var(--foreground)]">
          Convites Enviados
        </h3>
        <div className="space-y-2">
          {invites.map((invite) => (
            <div
              key={invite.id}
              className="flex items-center justify-between rounded-lg border border-[var(--border-color)] bg-[var(--surface)] p-3"
            >
              <span className="text-[var(--foreground)]">{invite.email}</span>
              <span
                className={`rounded-md border px-2 py-1 text-xs ${
                  invite.status === "PENDENTE"
                    ? "border-[#fdd663] bg-[#fff8e1] text-[#8d6708]"
                    : invite.status === "ACEITO"
                    ? "border-[#b7dfbe] bg-[var(--success-surface)] text-[var(--success-text)]"
                    : "border-[#f4c7c3] bg-[var(--danger-surface)] text-[var(--danger-text)]"
                }`}
              >
                {invite.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
