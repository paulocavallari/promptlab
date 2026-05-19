/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { PromptCard } from "@/components/PromptCard";

describe("PromptCard", () => {
  const mockPrompt = {
    id: "1",
    content: "Explique a Segunda Guerra Mundial em 5 parágrafos",
    category: "História",
    taskType: "Resumo",
    complexity: "Intermediário",
    technique: "instrução-direta",
    author: { name: "João Silva" },
    createdAt: new Date("2024-01-15"),
  };

  const mockOnClick = jest.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it("should render prompt content", () => {
    render(<PromptCard prompt={mockPrompt} onClick={mockOnClick} />);

    expect(
      screen.getByText("Explique a Segunda Guerra Mundial em 5 parágrafos")
    ).toBeInTheDocument();
  });

  it("should display category", () => {
    render(<PromptCard prompt={mockPrompt} onClick={mockOnClick} />);

    expect(screen.getByText("História")).toBeInTheDocument();
  });

  it("should display author name", () => {
    render(<PromptCard prompt={mockPrompt} onClick={mockOnClick} />);

    expect(screen.getByText("João Silva")).toBeInTheDocument();
  });

  it("should call onClick when clicked", () => {
    render(<PromptCard prompt={mockPrompt} onClick={mockOnClick} />);

    const card = screen.getByRole("button");
    fireEvent.click(card);

    expect(mockOnClick).toHaveBeenCalledWith(mockPrompt);
  });

  it("should display task type", () => {
    render(<PromptCard prompt={mockPrompt} onClick={mockOnClick} />);

    expect(screen.getByText("Resumo")).toBeInTheDocument();
  });
});
