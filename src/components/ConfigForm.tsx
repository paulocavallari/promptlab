"use client";

import { useState } from "react";

interface ConfigFormProps {
  onSave: (config: {
    baseUrl: string;
    apiKey: string;
    model: string;
  }) => void;
  initialConfig?: {
    baseUrl: string;
    apiKey: string;
    model: string;
  };
}

export function ConfigForm({ onSave, initialConfig }: ConfigFormProps) {
  const [baseUrl, setBaseUrl] = useState(initialConfig?.baseUrl || "");
  const [apiKey, setApiKey] = useState(initialConfig?.apiKey || "");
  const [model, setModel] = useState(initialConfig?.model || "");
  const [error, setError] = useState("");

  const validateUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!baseUrl || !validateUrl(baseUrl)) {
      setError("URL inválida");
      return;
    }

    if (!apiKey) {
      setError("API Key é obrigatória");
      return;
    }

    if (!model) {
      setError("Modelo é obrigatório");
      return;
    }

    onSave({ baseUrl, apiKey, model });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="pl-alert-error p-3 text-sm">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="baseUrl"
          className="block text-sm font-medium text-[var(--foreground)]"
        >
          Base URL
        </label>
        <input
          id="baseUrl"
          type="text"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="https://api.openai.com"
          className="pl-field mt-1 block w-full px-3 py-2"
        />
      </div>

      <div>
        <label
          htmlFor="apiKey"
          className="block text-sm font-medium text-[var(--foreground)]"
        >
          API Key
        </label>
        <input
          id="apiKey"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-..."
          className="pl-field mt-1 block w-full px-3 py-2"
        />
      </div>

      <div>
        <label
          htmlFor="model"
          className="block text-sm font-medium text-[var(--foreground)]"
        >
          Modelo
        </label>
        <input
          id="model"
          type="text"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="gpt-4"
          className="pl-field mt-1 block w-full px-3 py-2"
        />
      </div>

      <button
        type="submit"
        className="pl-button-primary w-full px-4 py-2"
      >
        Salvar
      </button>
    </form>
  );
}
