/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { InviteManager } from "@/components/InviteManager";

describe("InviteManager", () => {
  const mockOnInvite = jest.fn();
  const mockInvites = [
    {
      id: "1",
      email: "student@example.com",
      status: "PENDENTE",
      createdAt: new Date("2024-01-15"),
    },
    {
      id: "2",
      email: "accepted@example.com",
      status: "ACEITO",
      createdAt: new Date("2024-01-10"),
    },
  ];

  beforeEach(() => {
    mockOnInvite.mockClear();
  });

  it("should render invite form", () => {
    render(
      <InviteManager invites={mockInvites} onInvite={mockOnInvite} />
    );

    expect(screen.getByLabelText("Email do aluno")).toBeInTheDocument();
    expect(screen.getByText("Enviar Convite")).toBeInTheDocument();
  });

  it("should validate email format", async () => {
    render(
      <InviteManager invites={mockInvites} onInvite={mockOnInvite} />
    );

    const emailInput = screen.getByLabelText("Email do aluno");
    fireEvent.change(emailInput, { target: { value: "invalid-email" } });

    const submitButton = screen.getByText("Enviar Convite");
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Email inválido")).toBeInTheDocument();
    });
  });

  it("should call onInvite with email", async () => {
    render(
      <InviteManager invites={mockInvites} onInvite={mockOnInvite} />
    );

    const emailInput = screen.getByLabelText("Email do aluno");
    fireEvent.change(emailInput, {
      target: { value: "newstudent@example.com" },
    });

    const submitButton = screen.getByText("Enviar Convite");
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnInvite).toHaveBeenCalledWith("newstudent@example.com");
    });
  });

  it("should display invites list", () => {
    render(
      <InviteManager invites={mockInvites} onInvite={mockOnInvite} />
    );

    expect(screen.getByText("student@example.com")).toBeInTheDocument();
    expect(screen.getByText("accepted@example.com")).toBeInTheDocument();
  });

  it("should display invite status", () => {
    render(
      <InviteManager invites={mockInvites} onInvite={mockOnInvite} />
    );

    expect(screen.getByText("PENDENTE")).toBeInTheDocument();
    expect(screen.getByText("ACEITO")).toBeInTheDocument();
  });
});
