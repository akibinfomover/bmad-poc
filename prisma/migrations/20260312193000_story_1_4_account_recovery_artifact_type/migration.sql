-- Story 1.4: account recovery artifact typing support

ALTER TABLE "verification_artifacts"
  ADD COLUMN "type" TEXT NOT NULL DEFAULT 'verification';

CREATE INDEX "verification_artifacts_user_id_type_idx"
  ON "verification_artifacts" ("user_id", "type");
