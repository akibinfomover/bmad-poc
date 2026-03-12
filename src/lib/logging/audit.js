import crypto from "node:crypto";

const auditEvents = [];

export function recordAuditEvent({
  eventName,
  actorType,
  actorId = null,
  entityId,
  metadata,
}) {
  const event = {
    eventId: crypto.randomUUID(),
    eventName,
    actorType,
    actorId,
    entityId,
    occurredAt: new Date().toISOString(),
    data: metadata ?? {},
  };
  auditEvents.push(event);
  return event;
}

export function getAuditEvents() {
  return [...auditEvents];
}

export function resetAuditEvents() {
  auditEvents.length = 0;
}
