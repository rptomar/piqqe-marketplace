import crypto from 'node:crypto';
import { memoryStore, AuditRecord } from './store';

export class AuditService {
  /**
   * Append an immutable audit record (SEC-07)
   */
  static log(entry: {
    actorId?: string;
    actorType: 'USER' | 'STAFF' | 'SYSTEM';
    action: string;
    entity: string;
    entityId?: string;
    beforeJson?: any;
    afterJson?: any;
    ipAddress?: string;
    userAgent?: string;
  }): AuditRecord {
    const record: AuditRecord = {
      id: crypto.randomUUID(),
      ...entry,
      createdAt: new Date(),
    };

    if (!memoryStore.auditLogs) {
      memoryStore.auditLogs = [];
    }
    memoryStore.auditLogs.push(record);
    console.log(`[AUDIT] ${record.actorType} (${record.actorId || 'anon'}) -> ${record.action} on ${record.entity} [${record.entityId || '-'}]`);
    return record;
  }

  static getLogsForEntity(entity: string, entityId: string): AuditRecord[] {
    return memoryStore.auditLogs.filter((l) => l.entity === entity && l.entityId === entityId);
  }

  static getAllLogs(): AuditRecord[] {
    return [...memoryStore.auditLogs];
  }
}
