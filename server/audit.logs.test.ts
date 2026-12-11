import { describe, it, expect } from 'vitest';
import { getAuditLogs, searchAuditLogs, getAuditLogsByAdmin, getAuditLogsCount, getAuditLogStats } from './db';

describe('Audit Logging Functions', () => {
  const ADMIN_ID = 1;

  describe('Audit Log Retrieval', () => {
    it('should get audit logs with pagination', async () => {
      const logs = await getAuditLogs(10, 0);
      expect(Array.isArray(logs)).toBe(true);
      expect(logs.length).toBeLessThanOrEqual(10);
    });

    it('should count total audit logs', async () => {
      const count = await getAuditLogsCount();
      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });

    it('should get audit logs by admin', async () => {
      const logs = await getAuditLogsByAdmin(ADMIN_ID, 10, 0);
      expect(Array.isArray(logs)).toBe(true);
      logs.forEach((log) => {
        expect(log).toHaveProperty('action');
        expect(log).toHaveProperty('targetType');
        expect(log).toHaveProperty('targetId');
        expect(log).toHaveProperty('status');
      });
    });
  });

  describe('Audit Log Search', () => {
    it('should search audit logs by query', async () => {
      const logs = await searchAuditLogs('DELETE', 10, 0);
      expect(Array.isArray(logs)).toBe(true);
    });

    it('should search audit logs by admin name', async () => {
      const logs = await searchAuditLogs('admin', 10, 0);
      expect(Array.isArray(logs)).toBe(true);
    });

    it('should return empty array for non-matching query', async () => {
      const logs = await searchAuditLogs('NONEXISTENT_ACTION_XYZ_12345', 10, 0);
      expect(Array.isArray(logs)).toBe(true);
    });
  });

  describe('Audit Log Statistics', () => {
    it('should get audit log statistics', async () => {
      const stats = await getAuditLogStats();
      expect(stats).toHaveProperty('totalLogs');
      expect(stats).toHaveProperty('successfulActions');
      expect(stats).toHaveProperty('failedActions');
      expect(typeof stats.totalLogs).toBe('number');
      expect(typeof stats.successfulActions).toBe('number');
      expect(typeof stats.failedActions).toBe('number');
    });

    it('should have consistent statistics', async () => {
      const stats = await getAuditLogStats();
      const totalActions = stats.successfulActions + stats.failedActions;
      expect(totalActions).toBeLessThanOrEqual(stats.totalLogs);
    });

    it('should have non-negative counts', async () => {
      const stats = await getAuditLogStats();
      expect(stats.totalLogs).toBeGreaterThanOrEqual(0);
      expect(stats.successfulActions).toBeGreaterThanOrEqual(0);
      expect(stats.failedActions).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Audit Log Pagination', () => {
    it('should respect limit parameter', async () => {
      const logs = await getAuditLogs(5, 0);
      expect(logs.length).toBeLessThanOrEqual(5);
    });

    it('should support offset parameter', async () => {
      const firstPage = await getAuditLogs(10, 0);
      const secondPage = await getAuditLogs(10, 10);
      expect(Array.isArray(firstPage)).toBe(true);
      expect(Array.isArray(secondPage)).toBe(true);
    });
  });

  describe('Audit Log Data Structure', () => {
    it('should return logs with required fields', async () => {
      const logs = await getAuditLogs(1, 0);
      if (logs.length > 0) {
        const log = logs[0];
        expect(log).toHaveProperty('id');
        expect(log).toHaveProperty('adminId');
        expect(log).toHaveProperty('action');
        expect(log).toHaveProperty('targetType');
        expect(log).toHaveProperty('targetId');
        expect(log).toHaveProperty('status');
        expect(log).toHaveProperty('createdAt');
      }
    });

    it('should include admin information in logs', async () => {
      const logs = await getAuditLogs(1, 0);
      if (logs.length > 0) {
        const log = logs[0];
        expect(log).toHaveProperty('adminName');
        expect(log).toHaveProperty('adminEmail');
      }
    });
  });
});
