/**
 * @jest-environment node
 */

import { db } from "@/lib/db";

describe("Database Configuration", () => {
  it("should expose prisma client methods", () => {
    expect(db).toBeDefined();
    expect(typeof db.$disconnect).toBe("function");
    expect(typeof db.$connect).toBe("function");
  });

  it("should expose required models", () => {
    expect(db.user).toBeDefined();
    expect(db.prompt).toBeDefined();
    expect(db.invite).toBeDefined();
    expect(db.aIConfig).toBeDefined();
  });

  it("should use DATABASE_URL in test runs", () => {
    expect(process.env.DATABASE_URL).toBeDefined();
  });
});
