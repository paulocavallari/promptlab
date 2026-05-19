/**
 * @jest-environment node
 */

import {
  generateInviteToken,
  calculateExpirationDate,
  validateInviteToken,
  createInvite,
  acceptInvite,
} from "@/lib/invite-helpers";
import { db } from "@/lib/db";

jest.mock("@/lib/db", () => ({
  db: {
    invite: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
    user: {
      create: jest.fn(),
      delete: jest.fn(),
    },
    $disconnect: jest.fn(),
  },
}));

type InviteRecord = {
  id: string;
  email: string;
  token: string;
  status: string;
  expiresAt: Date;
  senderId: string;
};

describe("Invite System", () => {
  const mockedInvite = db.invite as {
    findFirst: jest.Mock;
    create: jest.Mock;
    findUnique: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
    deleteMany: jest.Mock;
  };
  const mockedUser = db.user as {
    create: jest.Mock;
    delete: jest.Mock;
  };

  let invites: InviteRecord[] = [];
  let users: Array<{ id: string; email: string; name: string; role: string }>;

  beforeEach(() => {
    invites = [];
    users = [];

    mockedInvite.findFirst.mockImplementation(async ({ where }: { where: { email: string; status: string } }) =>
      invites.find((i) => i.email === where.email && i.status === where.status) ?? null
    );

    mockedInvite.create.mockImplementation(async ({ data }: { data: Omit<InviteRecord, "id" | "status"> & Partial<Pick<InviteRecord, "status">> }) => {
      const created: InviteRecord = {
        id: `inv-${invites.length + 1}`,
        email: data.email,
        token: data.token,
        status: data.status ?? "PENDENTE",
        expiresAt: data.expiresAt,
        senderId: data.senderId,
      };
      invites.push(created);
      return created;
    });

    mockedInvite.findUnique.mockImplementation(async ({ where }: { where: { token?: string; id?: string } }) =>
      invites.find((i) => (where.token ? i.token === where.token : i.id === where.id)) ?? null
    );

    mockedInvite.update.mockImplementation(async ({ where, data }: { where: { id: string }; data: Partial<InviteRecord> }) => {
      const target = invites.find((i) => i.id === where.id);
      if (!target) return null;
      Object.assign(target, data);
      return target;
    });

    mockedInvite.delete.mockImplementation(async ({ where }: { where: { id: string } }) => {
      invites = invites.filter((i) => i.id !== where.id);
      return null;
    });

    mockedUser.create.mockImplementation(async ({ data }: { data: { email: string; name: string; role: string } }) => {
      const created = {
        id: `usr-${users.length + 1}`,
        email: data.email,
        name: data.name,
        role: data.role,
      };
      users.push(created);
      return created;
    });
  });

  describe("Token Generation", () => {
    it("should generate unique token", () => {
      const token1 = generateInviteToken();
      const token2 = generateInviteToken();

      expect(token1).toBeDefined();
      expect(token2).toBeDefined();
      expect(token1).not.toBe(token2);
    });

    it("should generate token with sufficient length", () => {
      const token = generateInviteToken();
      expect(token.length).toBeGreaterThanOrEqual(32);
    });
  });

  describe("Expiration Date", () => {
    it("should calculate expiration 7 days from now", () => {
      const now = new Date();
      const expiration = calculateExpirationDate();

      const diffTime = expiration.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      expect(diffDays).toBeGreaterThanOrEqual(7);
      expect(diffDays).toBeLessThanOrEqual(8);
    });
  });

  describe("Invite Creation", () => {
    it("should create invite successfully", async () => {
      const invite = await createInvite("student@example.com", "admin-1");

      expect(invite).toBeDefined();
      expect(invite.email).toBe("student@example.com");
      expect(invite.token).toBeDefined();
      expect(invite.status).toBe("PENDENTE");
      expect(invite.senderId).toBe("admin-1");
    });

    it("should not create duplicate invite for same email", async () => {
      await createInvite("duplicate@example.com", "admin-1");

      await expect(
        createInvite("duplicate@example.com", "admin-1")
      ).rejects.toThrow("Já existe um convite pendente para este email");
    });
  });

  describe("Token Validation", () => {
    it("should validate non-expired token", async () => {
      const invite = await createInvite("valid@example.com", "admin-1");
      const validated = await validateInviteToken(invite.token);

      expect(validated).toBeDefined();
      expect(validated?.email).toBe("valid@example.com");
      expect(validated?.status).toBe("PENDENTE");
    });

    it("should reject invalid token", async () => {
      const validated = await validateInviteToken("invalid-token");
      expect(validated).toBeNull();
    });

    it("should reject expired token", async () => {
      const expired = await mockedInvite.create({
        data: {
          email: "expired@example.com",
          token: "expired-token",
          status: "PENDENTE",
          expiresAt: new Date(Date.now() - 1000),
          senderId: "admin-1",
        },
      });

      const validated = await validateInviteToken(expired.token);
      expect(validated).toBeNull();
    });

    it("should reject already accepted token", async () => {
      const invite = await createInvite("accepted@example.com", "admin-1");
      await mockedInvite.update({
        where: { id: invite.id },
        data: { status: "ACEITO" },
      });

      const validated = await validateInviteToken(invite.token);
      expect(validated).toBeNull();
    });
  });

  describe("Invite Acceptance", () => {
    it("should accept invite and create user", async () => {
      const invite = await createInvite("newuser@example.com", "admin-1");
      const user = await acceptInvite(invite.token, "New User", "newpassword123");

      expect(user).toBeDefined();
      expect(user.email).toBe("newuser@example.com");
      expect(user.name).toBe("New User");
      expect(user.role).toBe("ALUNO");

      const updatedInvite = invites.find((i) => i.id === invite.id);
      expect(updatedInvite?.status).toBe("ACEITO");
    });

    it("should not accept invalid token", async () => {
      await expect(
        acceptInvite("invalid-token", "User", "password")
      ).rejects.toThrow("Convite inválido ou expirado");
    });
  });
});
