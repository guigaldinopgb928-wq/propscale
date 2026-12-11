import { describe, it, expect, beforeAll } from 'vitest';
import { getAllUsers, getUsersCount, getUserStats, getAllConversationsAdmin, getConversationsCountAdmin, getConversationStats } from './db';

describe('Admin Dashboard Database Functions', () => {
  describe('User Management', () => {
    it('should get all users with pagination', async () => {
      const users = await getAllUsers(10, 0);
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeLessThanOrEqual(10);
    });

    it('should count total users', async () => {
      const count = await getUsersCount();
      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });

    it('should get user statistics', async () => {
      const stats = await getUserStats();
      expect(stats).toHaveProperty('totalUsers');
      expect(stats).toHaveProperty('adminCount');
      expect(stats).toHaveProperty('completedOnboarding');
      expect(typeof stats.totalUsers).toBe('number');
      expect(typeof stats.adminCount).toBe('number');
      expect(typeof stats.completedOnboarding).toBe('number');
    });

    it('should return admin count less than or equal to total users', async () => {
      const stats = await getUserStats();
      expect(stats.adminCount).toBeLessThanOrEqual(stats.totalUsers);
    });

    it('should return completed onboarding count less than or equal to total users', async () => {
      const stats = await getUserStats();
      expect(stats.completedOnboarding).toBeLessThanOrEqual(stats.totalUsers);
    });
  });

  describe('Conversation Management', () => {
    it('should get all conversations with pagination', async () => {
      const conversations = await getAllConversationsAdmin(10, 0);
      expect(Array.isArray(conversations)).toBe(true);
      expect(conversations.length).toBeLessThanOrEqual(10);
    });

    it('should count total conversations', async () => {
      const count = await getConversationsCountAdmin();
      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });

    it('should get conversation statistics', async () => {
      const stats = await getConversationStats();
      expect(stats).toHaveProperty('totalConversations');
      expect(stats).toHaveProperty('activeConversations');
      expect(stats).toHaveProperty('archivedConversations');
      expect(typeof stats.totalConversations).toBe('number');
      expect(typeof stats.activeConversations).toBe('number');
      expect(typeof stats.archivedConversations).toBe('number');
    });

    it('should return active conversations count less than or equal to total conversations', async () => {
      const stats = await getConversationStats();
      expect(stats.activeConversations).toBeLessThanOrEqual(stats.totalConversations);
    });

    it('should return archived conversations count less than or equal to total conversations', async () => {
      const stats = await getConversationStats();
      expect(stats.archivedConversations).toBeLessThanOrEqual(stats.totalConversations);
    });
  });

  describe('Data Consistency', () => {
    it('should have consistent user count', async () => {
      const users = await getAllUsers(1000, 0);
      const count = await getUsersCount();
      expect(users.length).toBeLessThanOrEqual(count);
    });

    it('should have consistent conversation count', async () => {
      const conversations = await getAllConversationsAdmin(1000, 0);
      const count = await getConversationsCountAdmin();
      expect(conversations.length).toBeLessThanOrEqual(count);
    });
  });
});
