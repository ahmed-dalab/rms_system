import { AuditLogModel } from "@/server/db/models/audit-log.model";
import { withDb } from "@/server/db/with-db";
import type { SessionUser } from "@/types/user";

type RecordAuditInput = {
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  actor: Pick<SessionUser, "id" | "displayName" | "email" | "role">;
  metadata?: Record<string, unknown> | null;
};

export async function recordAudit(input: RecordAuditInput): Promise<void> {
  try {
    await withDb(() =>
      AuditLogModel.create({
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        summary: input.summary,
        actorId: input.actor.id,
        actorName: input.actor.displayName ?? input.actor.email,
        actorRole: input.actor.role,
        metadata: input.metadata ?? null,
      }),
    );
  } catch {
    // Auditing must not block business actions.
  }
}