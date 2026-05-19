/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ConfigForm } from "@/components/ConfigForm";

describe("ConfigForm", () => {
  const mockOnSave = jest.fn();

  beforeEach(() => {
    mockOnSave.mockClear();
  });

  it("should render configuration fields", () => {
    render(<ConfigForm onSave={mockOnSave} />);

    expect(screen.getByLabelText("Base URL")).toBeInTheDocument();
    expect(screen.getByLabelText("API Key")).toBeInTheDocument();
    expect(screen.getByLabelText("Modelo")).toBeInTheDocument();
  });

  it("should validate URL format", async () => {
    render(<ConfigForm onSave={mockOnSave} />);

    const urlInput = screen.getByLabelText("Base URL");
    fireEvent.change(urlInput, { target: { value: "invalid-url" } });

    const submitButton = screen.getByText("Salvar");
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("URL inválida")).toBeInTheDocument();
    });
  });

  it("should call onSave with form data", async () => {
    render(<ConfigForm onSave={mockOnSave} />);

    fireEvent.change(screen.getByLabelText("Base URL"), {
      target: { value: "https://api.openai.com" },
    });
    fireEvent.change(screen.getByLabelText("API Key"), {
      target: { value: "sk-test123" },
    });
    fireEvent.change(screen.getByLabelText("Modelo"), {
      target: { value: "gpt-4" },
    });

    const submitButton = screen.getByText("Salvar");
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith({
        baseUrl: "https://api.openai.com",
        apiKey: "sk-test123",
        model: "gpt-4",
      });
    });
  });
});
