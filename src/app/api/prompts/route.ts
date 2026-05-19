import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { content, response, category, taskType, complexity, technique } =
      await req.json();

    if (!content) {
      return NextResponse.json(
        { error: "Conteúdo é obrigatório" },
        { status: 400 }
      );
    }

    const prompt = await db.prompt.create({
      data: {
        content,
        response,
        category: category || "Geral",
        taskType: taskType || "Geral",
        complexity: complexity || "Intermediário",
        technique: technique || "outro",
        authorId: session.user.id,
      },
      include: {
        author: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json(prompt, { status: 201 });
  } catch (error) {
    console.error("Create prompt error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const categories = searchParams.get("categories")?.split(",") || [];
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: {
      content?: { contains: string };
      category?: { in: string[] };
    } = {};

    if (search) {
      where.content = { contains: search };
    }

    if (categories.length > 0) {
      where.category = { in: categories };
    }

    const [prompts, total] = await Promise.all([
      db.prompt.findMany({
        where,
        include: {
          author: {
            select: { name: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.prompt.count({ where }),
    ]);

    return NextResponse.json({
      prompts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get prompts error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
