/**
 * @jest-environment node
 */

import { hashPassword, verifyPassword, validateCredentials, isAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";

jest.mock("@/lib/db", () => ({
  db: {
    user: {
      findUnique: jest.fn(),
    },
    $disconnect: jest.fn(),
  },
}));

describe("Authentication", () => {
  const mockedFindUnique = db.user.findUnique as jest.Mock;

  describe("Password Hashing", () => {
    it("should hash password correctly", async () => {
      const password = "testPassword123";
      const hash = await hashPassword(password);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
    });

    it("should verify correct password", async () => {
      const password = "testPassword123";
      const hash = await hashPassword(password);

      const isValid = await verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });

    it("should reject incorrect password", async () => {
      const password = "testPassword123";
      const wrongPassword = "wrongPassword";
      const hash = await hashPassword(password);

      const isValid = await verifyPassword(wrongPassword, hash);
      expect(isValid).toBe(false);
    });
  });

  describe("Credential Validation", () => {
    beforeEach(() => {
      mockedFindUnique.mockReset();
    });

    it("should validate correct credentials", async () => {
      const hashed = await hashPassword("password123");
      mockedFindUnique.mockResolvedValue({
        id: "u1",
        email: "test@example.com",
        name: "Test User",
        passwordHash: hashed,
        role: "ALUNO",
      });

      const result = await validateCredentials("test@example.com", "password123");

      expect(result).toBeDefined();
      expect(result?.email).toBe("test@example.com");
      expect(result?.role).toBe("ALUNO");
    });

    it("should reject invalid credentials", async () => {
      mockedFindUnique.mockResolvedValue(null);
      const result = await validateCredentials("nonexistent@example.com", "password123");
      expect(result).toBeNull();
    });
  });

  describe("Role Verification", () => {
    it("should identify admin user", async () => {
      const adminUser = { id: "1", role: "ADMIN" };
      expect(isAdmin(adminUser)).toBe(true);
    });

    it("should identify non-admin user", async () => {
      const regularUser = { id: "2", role: "ALUNO" };
      expect(isAdmin(regularUser)).toBe(false);
    });
  });
});
