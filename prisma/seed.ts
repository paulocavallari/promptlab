import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL!;
const sslCa = process.env.SUPABASE_SSL_CA?.replace(/\\n/g, "\n");
const adapter = sslCa
  ? new PrismaPg(
      new Pool({
        connectionString: databaseUrl,
        ssl: { ca: sslCa, rejectUnauthorized: true },
      }),
    )
  : new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await hash("password123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("Created admin user:", admin.email);

  // Create student user
  const studentPassword = await hash("password123", 10);
  const student = await prisma.user.upsert({
    where: { email: "student@example.com" },
    update: {},
    create: {
      email: "student@example.com",
      name: "Student User",
      passwordHash: studentPassword,
      role: "ALUNO",
    },
  });
  console.log("Created student user:", student.email);

  // Create sample prompts
  const prompts = [
    {
      content: "Explique a Segunda Guerra Mundial em 5 parágrafos",
      category: "História",
      taskType: "Resumo",
      complexity: "Intermediário",
      technique: "instrução-direta",
      authorId: student.id,
    },
    {
      content: "Crie uma história curta sobre um robô que aprende a sentir emoções",
      category: "Linguagens",
      taskType: "Criação",
      complexity: "Avançado",
      technique: "persona",
      authorId: student.id,
    },
    {
      content: "Resolva a equação quadrática x² + 5x + 6 = 0",
      category: "Matemática",
      taskType: "Explicação",
      complexity: "Básico",
      technique: "chain-of-thought",
      authorId: admin.id,
    },
  ];

  for (const prompt of prompts) {
    await prisma.prompt.create({ data: prompt });
  }
  console.log("Created sample prompts");

  // Create sample invites
  await prisma.invite.create({
    data: {
      email: "newstudent@example.com",
      token: "sample-invite-token",
      status: "PENDENTE",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      senderId: admin.id,
    },
  });
  console.log("Created sample invite");

  // Create AI config
  await prisma.aIConfig.create({
    data: {
      baseUrl: "https://api.openai.com",
      apiKey: "sk-test-key",
      model: "gpt-4",
      isActive: true,
    },
  });
  console.log("Created AI config");

  console.log("Database seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
