/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { CategoryFilter } from "@/components/CategoryFilter";

describe("CategoryFilter", () => {
  const mockCategories = ["História", "Ciências", "Matemática", "Linguagens"];
  const mockOnFilterChange = jest.fn();

  beforeEach(() => {
    mockOnFilterChange.mockClear();
  });

  it("should render all categories", () => {
    render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategories={[]}
        onFilterChange={mockOnFilterChange}
      />
    );

    expect(screen.getByText("História")).toBeInTheDocument();
    expect(screen.getByText("Ciências")).toBeInTheDocument();
    expect(screen.getByText("Matemática")).toBeInTheDocument();
    expect(screen.getByText("Linguagens")).toBeInTheDocument();
  });

  it("should allow category selection", () => {
    render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategories={[]}
        onFilterChange={mockOnFilterChange}
      />
    );

    const historyButton = screen.getByText("História");
    fireEvent.click(historyButton);

    expect(mockOnFilterChange).toHaveBeenCalledWith(["História"]);
  });

  it("should allow category deselection", () => {
    render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategories={["História"]}
        onFilterChange={mockOnFilterChange}
      />
    );

    const historyButton = screen.getByText("História");
    fireEvent.click(historyButton);

    expect(mockOnFilterChange).toHaveBeenCalledWith([]);
  });

  it("should allow multiple category selection", () => {
    render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategories={["História"]}
        onFilterChange={mockOnFilterChange}
      />
    );

    const scienceButton = screen.getByText("Ciências");
    fireEvent.click(scienceButton);

    expect(mockOnFilterChange).toHaveBeenCalledWith(["História", "Ciências"]);
  });

  it("should clear all filters", () => {
    render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategories={["História", "Ciências"]}
        onFilterChange={mockOnFilterChange}
      />
    );

    const clearButton = screen.getByText("Limpar filtros");
    fireEvent.click(clearButton);

    expect(mockOnFilterChange).toHaveBeenCalledWith([]);
  });
});
