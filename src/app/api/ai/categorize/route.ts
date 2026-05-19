import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getActiveConfig, categorizePrompt } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt é obrigatório" },
        { status: 400 }
      );
    }

    const config = await getActiveConfig();

    if (!config) {
      return NextResponse.json(
        { error: "Configuração de IA não encontrada" },
        { status: 500 }
      );
    }

    const categories = await categorizePrompt(prompt, config);

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Categorization error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
