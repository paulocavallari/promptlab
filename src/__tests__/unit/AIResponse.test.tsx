/**
 * @jest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AIResponse } from "@/components/AIResponse";

describe("AIResponse", () => {
  it("should show waiting message when empty", () => {
    render(<AIResponse content="" isLoading={false} />);

    expect(screen.getByText("Aguardando prompt...")).toBeInTheDocument();
  });

  it("should show loading indicator when loading", () => {
    render(<AIResponse content="" isLoading={true} />);

    expect(screen.getByText("Gerando resposta...")).toBeInTheDocument();
  });

  it("should display content when provided", () => {
    render(<AIResponse content="Conteúdo da resposta" isLoading={false} />);

    expect(screen.getByText("Conteúdo da resposta")).toBeInTheDocument();
  });

  it("should have correct label", () => {
    render(<AIResponse content="" isLoading={false} />);

    expect(screen.getByText("Resposta da IA")).toBeInTheDocument();
  });

  it("should show content during streaming", () => {
    render(
      <AIResponse content="Resposta parcial..." isLoading={true} />
    );

    expect(screen.getByText("Resposta parcial...")).toBeInTheDocument();
    expect(screen.getByText("Gerando resposta...")).toBeInTheDocument();
  });
});
