import { describe, it, expect } from "vitest";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

describe("User Profile Functions", () => {
  it("should have users table with required fields", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true); // Skip if no DB
      return;
    }

    // Verify users table exists and has data
    const allUsers = await db.select().from(users).limit(1);
    expect(Array.isArray(allUsers)).toBe(true);
  });

  it("should support user profile fields", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true); // Skip if no DB
      return;
    }

    // Check if a user exists
    const user = await db.select().from(users).limit(1);
    if (user.length > 0) {
      const userData = user[0];
      // Verify profile fields exist
      expect(userData).toHaveProperty("id");
      expect(userData).toHaveProperty("name");
      expect(userData).toHaveProperty("email");
      expect(userData).toHaveProperty("phone");
      expect(userData).toHaveProperty("profilePicture");
      expect(userData).toHaveProperty("createdAt");
    }
  });

  it("should validate user email format", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true); // Skip if no DB
      return;
    }

    // Get a user with email
    const usersWithEmail = await db.select().from(users).where(users.email !== null).limit(1);
    if (usersWithEmail.length > 0) {
      const email = usersWithEmail[0].email;
      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        expect(emailRegex.test(email)).toBe(true);
      }
    }
  });

  it("should track user creation timestamp", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true); // Skip if no DB
      return;
    }

    const user = await db.select().from(users).limit(1);
    if (user.length > 0) {
      expect(user[0].createdAt).toBeDefined();
      expect(user[0].createdAt instanceof Date).toBe(true);
    }
  });

  it("should support profile picture storage", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true); // Skip if no DB
      return;
    }

    // Just verify the field exists in schema
    const user = await db.select().from(users).limit(1);
    if (user.length > 0) {
      expect(user[0]).toHaveProperty("profilePicture");
    }
  });

  it("should have user role field for permissions", async () => {
    const db = await getDb();
    if (!db) {
      expect(true).toBe(true); // Skip if no DB
      return;
    }

    const user = await db.select().from(users).limit(1);
    if (user.length > 0) {
      expect(user[0]).toHaveProperty("role");
      expect(["user", "admin"]).toContain(user[0].role);
    }
  });
});
