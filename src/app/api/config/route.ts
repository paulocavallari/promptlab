import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 403 }
      );
    }

    const config = await db.aIConfig.findFirst({
      where: { isActive: true },
    });

    if (!config) {
      return NextResponse.json(null);
    }

    return NextResponse.json({
      id: config.id,
      baseUrl: config.baseUrl,
      apiKey: config.apiKey,
      model: config.model,
    });
  } catch (error) {
    console.error("Get config error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 403 }
      );
    }

    const { baseUrl, apiKey, model } = await req.json();

    if (!baseUrl || !apiKey || !model) {
      return NextResponse.json(
        { error: "Todos os campos são obrigatórios" },
        { status: 400 }
      );
    }

    // Deactivate existing configs
    await db.aIConfig.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    // Create new config
    const config = await db.aIConfig.create({
      data: {
        baseUrl,
        apiKey,
        model,
        isActive: true,
      },
    });

    return NextResponse.json(config, { status: 201 });
  } catch (error) {
    console.error("Create config error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
