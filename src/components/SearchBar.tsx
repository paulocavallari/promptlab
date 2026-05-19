"use client";

import { useState, useRef, useCallback } from "react";

interface SearchBarProps {
  onSearch: (term: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [value, setValue] = useState("");
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setValue(newValue);

      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        onSearch(newValue);
      }, 300);
    },
    [onSearch]
  );

  const handleClear = useCallback(() => {
    setValue("");
    onSearch("");
  }, [onSearch]);

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="Buscar prompts..."
        className="pl-field w-full px-4 py-2 pr-16"
      />
      {value && (
        <button
          onClick={handleClear}
          aria-label="Limpar"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[var(--accent-color)] hover:text-[var(--accent-color-hover)]"
        >
          Limpar
        </button>
      )}
    </div>
  );
}
