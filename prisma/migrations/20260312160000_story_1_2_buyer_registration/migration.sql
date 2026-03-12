-- Story 1.2 baseline auth + verification + audit schema

CREATE TABLE "users" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT UNIQUE,
  "phone" TEXT UNIQUE,
  "password_hash" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'buyer',
  "is_verified" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "verification_artifacts" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "channel" TEXT NOT NULL,
  "code_hash" TEXT NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "used_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "verification_artifacts_user_id_idx"
  ON "verification_artifacts" ("user_id");

ALTER TABLE "verification_artifacts"
  ADD CONSTRAINT "verification_artifacts_user_id_fkey"
  FOREIGN KEY ("user_id")
  REFERENCES "users"("id")
  ON DELETE CASCADE
  ON UPDATE CASCADE;

CREATE TABLE "audit_events" (
  "id" TEXT PRIMARY KEY,
  "event_name" TEXT NOT NULL,
  "actor_type" TEXT NOT NULL,
  "actor_id" TEXT,
  "entity_id" TEXT NOT NULL,
  "metadata" JSONB,
  "occurred_at" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "audit_events_event_name_idx" ON "audit_events" ("event_name");
CREATE INDEX "audit_events_entity_id_idx" ON "audit_events" ("entity_id");
