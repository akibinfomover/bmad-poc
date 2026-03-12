-- Story 1.4: persist session revocation version per user

ALTER TABLE "users"
  ADD COLUMN "session_version" INTEGER NOT NULL DEFAULT 0;
