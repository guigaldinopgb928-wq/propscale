import { eq, lt } from "drizzle-orm";
import { getDb } from "../db";
import { aiCache, InsertAiCache } from "../../drizzle/schema";
import crypto from "crypto";

/**
 * Generate a hash of the input for cache key deduplication
 */
function generateInputHash(input: Record<string, any>): string {
  return crypto.createHash("sha256").update(JSON.stringify(input)).digest("hex");
}

/**
 * Generate a cache key from input
 */
function generateCacheKey(procedureName: string, inputHash: string): string {
  return `${procedureName}:${inputHash}`;
}

/**
 * Cache service for storing and retrieving AI responses
 */
export const cacheService = {
  /**
   * Get cached response if it exists and hasn't expired
   */
  async get(procedureName: string, input: Record<string, any>, userId?: number) {
    try {
      const inputHash = generateInputHash(input);
      const cacheKey = generateCacheKey(procedureName, inputHash);

      const db = await getDb();
      if (!db) return null;

      const cached = await db
        .select()
        .from(aiCache)
        .where(eq(aiCache.cacheKey, cacheKey))
        .limit(1);

      if (cached.length === 0) {
        return null;
      }

      const entry = cached[0];

      // Check if cache has expired
      if (new Date() > entry.expiresAt) {
        // Delete expired cache entry
        await db.delete(aiCache).where(eq(aiCache.id, entry.id));
        return null;
      }

      // Increment hit count
      await db
        .update(aiCache)
        .set({ hitCount: entry.hitCount + 1 })
        .where(eq(aiCache.id, entry.id));

      return JSON.parse(entry.responseData);
    } catch (error) {
      console.error("[Cache Service] Error retrieving cache:", error);
      return null;
    }
  },

  /**
   * Store a response in cache with TTL
   */
  async set(
    procedureName: string,
    input: Record<string, any>,
    response: any,
    ttlMinutes: number = 60,
    userId?: number
  ) {
    try {
      const db = await getDb();
      if (!db) return false;

      const inputHash = generateInputHash(input);
      const cacheKey = generateCacheKey(procedureName, inputHash);
      const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

      const cacheEntry: InsertAiCache = {
        userId: userId,
        cacheKey,
        responseData: JSON.stringify(response),
        inputHash,
        expiresAt,
        hitCount: 0,
      };

      await db.insert(aiCache).values(cacheEntry);
      return true;
    } catch (error) {
      console.error("[Cache Service] Error storing cache:", error);
      return false;
    }
  },

  /**
   * Clear expired cache entries
   */
  async clearExpired() {
    try {
      const db = await getDb();
      if (!db) return 0;

      const now = new Date();
      await db.delete(aiCache).where(lt(aiCache.expiresAt, now));
      console.log(`[Cache Service] Cleared expired entries`);
      return 0;
    } catch (error) {
      console.error("[Cache Service] Error clearing expired cache:", error);
      return 0;
    }
  },

  /**
   * Get cache statistics
   */
  async getStats() {
    try {
      const db = await getDb();
      if (!db) return { totalEntries: 0, totalHits: 0, avgHits: 0, entries: [] };

      const entries = await db.select().from(aiCache);

      const totalHits = entries.reduce((sum: number, entry: any) => sum + entry.hitCount, 0);
      const totalEntries = entries.length;
      const avgHits = totalEntries > 0 ? totalHits / totalEntries : 0;

      return {
        totalEntries,
        totalHits,
        avgHits: Math.round(avgHits * 100) / 100,
        entries: entries.map((e: any) => ({
          cacheKey: e.cacheKey,
          hitCount: e.hitCount,
          expiresAt: e.expiresAt,
          createdAt: e.createdAt,
        })),
      };
    } catch (error) {
      console.error("[Cache Service] Error getting stats:", error);
      return {
        totalEntries: 0,
        totalHits: 0,
        avgHits: 0,
        entries: [],
      };
    }
  },

  /**
   * Clear all cache for a specific user
   */
  async clearUserCache(userId: number) {
    try {
      const db = await getDb();
      if (!db) return 0;

      await db.delete(aiCache).where(eq(aiCache.userId, userId));
      console.log(`[Cache Service] Cleared entries for user ${userId}`);
      return 0;
    } catch (error) {
      console.error("[Cache Service] Error clearing user cache:", error);
      return 0;
    }
  },

  /**
   * Clear all cache
   */
  async clearAll() {
    try {
      const db = await getDb();
      if (!db) return 0;

      await db.delete(aiCache);
      console.log(`[Cache Service] Cleared all cache entries`);
      return 0;
    } catch (error) {
      console.error("[Cache Service] Error clearing all cache:", error);
      return 0;
    }
  },
};
