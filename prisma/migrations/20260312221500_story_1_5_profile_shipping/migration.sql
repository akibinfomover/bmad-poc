-- Story 1.5: buyer profile + default shipping persistence

ALTER TABLE "users"
  ADD COLUMN "first_name" TEXT,
  ADD COLUMN "last_name" TEXT,
  ADD COLUMN "default_shipping_name" TEXT,
  ADD COLUMN "default_shipping_phone" TEXT,
  ADD COLUMN "default_shipping_line1" TEXT,
  ADD COLUMN "default_shipping_line2" TEXT,
  ADD COLUMN "default_shipping_city" TEXT,
  ADD COLUMN "default_shipping_state" TEXT,
  ADD COLUMN "default_shipping_postal_code" TEXT,
  ADD COLUMN "default_shipping_country" TEXT;
