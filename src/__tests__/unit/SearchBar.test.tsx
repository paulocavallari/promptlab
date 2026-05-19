/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { SearchBar } from "@/components/SearchBar";

describe("SearchBar", () => {
  const mockOnSearch = jest.fn();

  beforeEach(() => {
    mockOnSearch.mockClear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("should render search input", () => {
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByPlaceholderText("Buscar prompts...");
    expect(input).toBeInTheDocument();
  });

  it("should call onSearch with debounce", () => {
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByPlaceholderText("Buscar prompts...");
    fireEvent.change(input, { target: { value: "história" } });

    // Should not call immediately
    expect(mockOnSearch).not.toHaveBeenCalled();

    // Fast-forward timer
    jest.advanceTimersByTime(300);

    expect(mockOnSearch).toHaveBeenCalledWith("história");
  });

  it("should clear search when X is clicked", () => {
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByPlaceholderText("Buscar prompts...");
    fireEvent.change(input, { target: { value: "teste" } });

    const clearButton = screen.getByRole("button", { name: /limpar/i });
    fireEvent.click(clearButton);

    expect(input).toHaveValue("");
    expect(mockOnSearch).toHaveBeenCalledWith("");
  });
});
