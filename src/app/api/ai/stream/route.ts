import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getActiveConfig, streamAIResponse } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return new Response("Não autorizado", { status: 401 });
    }

    const { prompt } = await req.json();

    if (!prompt) {
      return new Response("Prompt é obrigatório", { status: 400 });
    }

    const config = await getActiveConfig();

    if (!config) {
      return new Response("Configuração de IA não encontrada", { status: 500 });
    }

    const stream = await streamAIResponse(prompt, config);

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Streaming error:", error);
    return new Response("Erro interno do servidor", { status: 500 });
  }
}
