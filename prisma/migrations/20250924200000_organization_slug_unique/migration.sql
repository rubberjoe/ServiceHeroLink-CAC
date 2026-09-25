-- ServePath: enforce unique Organization.slug on existing production data.
-- Safe / idempotent:
--   * Does not DROP tables
--   * Does not DELETE rows
--   * Does not recreate the Organization table
--   * Assumes scripts/prepare-org-slugs.ts has already backfilled unique non-null slugs
--   * Safe if the unique index already exists

-- Ensure column exists (no-op when prepare script or prior db push already added it)
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "slug" TEXT;

-- Reject empty slugs at the database level only after backfill; convert any residual empties
-- to a deterministic fallback so SET NOT NULL cannot fail on blank strings.
UPDATE "Organization"
SET "slug" = 'org-' || REPLACE("id", '-', '')
WHERE "slug" IS NULL OR TRIM("slug") = '';

-- Enforce NOT NULL (PostgreSQL)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'Organization'
      AND column_name = 'slug'
      AND is_nullable = 'YES'
  ) THEN
    ALTER TABLE "Organization" ALTER COLUMN "slug" SET NOT NULL;
  END IF;
END $$;

-- Unique constraint via unique index (idempotent)
CREATE UNIQUE INDEX IF NOT EXISTS "Organization_slug_key" ON "Organization"("slug");
