"use client";

interface CategoryFilterProps {
  categories: string[];
  selectedCategories: string[];
  onFilterChange: (categories: string[]) => void;
}

export function CategoryFilter({
  categories,
  selectedCategories,
  onFilterChange,
}: CategoryFilterProps) {
  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      onFilterChange(selectedCategories.filter((c) => c !== category));
    } else {
      onFilterChange([...selectedCategories, category]);
    }
  };

  const clearFilters = () => {
    onFilterChange([]);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => toggleCategory(category)}
            className={`rounded-md border px-3 py-1.5 text-sm ${
              selectedCategories.includes(category)
                ? "border-[var(--accent-color)] bg-[var(--accent-color)] text-white"
                : "border-[var(--border-color)] bg-white text-[var(--foreground)] hover:border-[var(--border-color-strong)]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {selectedCategories.length > 0 && (
        <button
          onClick={clearFilters}
          className="text-sm text-[var(--accent-color)] hover:text-[var(--accent-color-hover)]"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
