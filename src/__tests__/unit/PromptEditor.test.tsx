/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { PromptEditor } from "@/components/PromptEditor";

describe("PromptEditor", () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it("should render textarea", () => {
    render(<PromptEditor value="" onChange={mockOnChange} />);

    const textarea = screen.getByPlaceholderText("Escreva seu prompt aqui...");
    expect(textarea).toBeInTheDocument();
  });

  it("should call onChange when text is typed", () => {
    render(<PromptEditor value="" onChange={mockOnChange} />);

    const textarea = screen.getByPlaceholderText("Escreva seu prompt aqui...");
    fireEvent.change(textarea, { target: { value: "Novo prompt" } });

    expect(mockOnChange).toHaveBeenCalledWith("Novo prompt");
  });

  it("should display current value", () => {
    render(<PromptEditor value="Prompt existente" onChange={mockOnChange} />);

    const textarea = screen.getByPlaceholderText("Escreva seu prompt aqui...");
    expect(textarea).toHaveValue("Prompt existente");
  });

  it("should have correct label", () => {
    render(<PromptEditor value="" onChange={mockOnChange} />);

    const label = screen.getByText("Seu Prompt");
    expect(label).toBeInTheDocument();
  });

  it("should accept multiline text", () => {
    render(<PromptEditor value="" onChange={mockOnChange} />);

    const textarea = screen.getByPlaceholderText("Escreva seu prompt aqui...");
    fireEvent.change(textarea, {
      target: { value: "Linha 1\nLinha 2\nLinha 3" },
    });

    expect(mockOnChange).toHaveBeenCalledWith("Linha 1\nLinha 2\nLinha 3");
  });
});
