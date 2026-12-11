import { createAuditLog } from './db';
import { InsertAuditLog } from '../drizzle/schema';

export interface AuditContext {
  adminId: number;
  ipAddress?: string;
  userAgent?: string;
}

export type AuditAction = 
  | 'DELETE_USER'
  | 'PROMOTE_USER'
  | 'DEMOTE_USER'
  | 'ARCHIVE_CONVERSATION'
  | 'DELETE_CONVERSATION'
  | 'UPDATE_SETTINGS'
  | 'VIEW_LOGS'
  | 'EXPORT_DATA'
  | 'RESET_PASSWORD'
  | 'CHANGE_ROLE';

export type AuditTargetType = 'USER' | 'CONVERSATION' | 'SYSTEM' | 'SETTING';

export async function logAuditAction(
  context: AuditContext,
  action: AuditAction,
  targetType: AuditTargetType,
  targetId: number,
  targetName?: string,
  details?: Record<string, unknown>,
  status: 'success' | 'failed' = 'success',
  errorMessage?: string
): Promise<number | null> {
  try {
    const log: InsertAuditLog = {
      adminId: context.adminId,
      action,
      targetType,
      targetId,
      targetName,
      details: details ? JSON.stringify(details) : null,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      status,
      errorMessage,
    };

    return await createAuditLog(log);
  } catch (error) {
    console.error('[Audit] Failed to log action:', error);
    // Don't throw - audit logging failure shouldn't break the main action
    return null;
  }
}

export function extractClientInfo(headers?: Record<string, string>) {
  return {
    ipAddress: headers?.['x-forwarded-for'] || headers?.['x-real-ip'] || 'unknown',
    userAgent: headers?.['user-agent'] || 'unknown',
  };
}
