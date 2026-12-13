import { AuditLogModel, type AuditLogDocument } from "@/server/db/models/audit-log.model";
import { withDb } from "@/server/db/with-db";
import type { AuditLogRecord } from "@/types/audit";

function toRecord(doc: AuditLogDocument): AuditLogRecord {
  return {
    id: doc._id.toString(),
    action: doc.action,
    entityType: doc.entityType,
    entityId: doc.entityId ?? null,
    summary: doc.summary,
    actorId: doc.actorId.toString(),
    actorName: doc.actorName,
    actorRole: doc.actorRole,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function listAuditLogs(limit = 200): Promise<AuditLogRecord[]> {
  return withDb(async () => {
    const docs = await AuditLogModel.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<AuditLogDocument[]>();
    return docs.map(toRecord);
  });
}