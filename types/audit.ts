export type AuditLogRecord = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  createdAt: string;
};