import { NextRequest, NextResponse } from "next/server";
import { validateInviteToken, acceptInvite } from "@/lib/invite-helpers";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const invite = await validateInviteToken(token);

    if (!invite) {
      return NextResponse.json(
        { error: "Convite inválido ou expirado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      email: invite.email,
      status: invite.status,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const { name, password } = await req.json();

    if (!name || !password) {
      return NextResponse.json(
        { error: "Nome e senha são obrigatórios" },
        { status: 400 }
      );
    }

    const user = await acceptInvite(token, name, password);

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Convite inválido ou expirado") {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
