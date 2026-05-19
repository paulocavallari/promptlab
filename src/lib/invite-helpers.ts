import { randomBytes } from "crypto";
import { db } from "./db";
import { hashPassword } from "./auth-helpers";

export function generateInviteToken(): string {
  return randomBytes(32).toString("hex");
}

export function calculateExpirationDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date;
}

export async function createInvite(email: string, senderId: string) {
  // Check for existing pending invite
  const existingInvite = await db.invite.findFirst({
    where: {
      email,
      status: "PENDENTE",
    },
  });

  if (existingInvite) {
    throw new Error("Já existe um convite pendente para este email");
  }

  const token = generateInviteToken();
  const expiresAt = calculateExpirationDate();

  return db.invite.create({
    data: {
      email,
      token,
      expiresAt,
      senderId,
    },
  });
}

export async function validateInviteToken(token: string) {
  const invite = await db.invite.findUnique({
    where: { token },
  });

  if (!invite) {
    return null;
  }

  if (invite.status !== "PENDENTE") {
    return null;
  }

  if (invite.expiresAt < new Date()) {
    return null;
  }

  return invite;
}

export async function acceptInvite(
  token: string,
  name: string,
  password: string
) {
  const invite = await validateInviteToken(token);

  if (!invite) {
    throw new Error("Convite inválido ou expirado");
  }

  const passwordHash = await hashPassword(password);

  // Create user
  const user = await db.user.create({
    data: {
      email: invite.email,
      name,
      passwordHash,
      role: "ALUNO",
    },
  });

  // Mark invite as accepted
  await db.invite.update({
    where: { id: invite.id },
    data: { status: "ACEITO" },
  });

  return user;
}
