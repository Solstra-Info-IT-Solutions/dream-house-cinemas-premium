-- Phase 1 CMS additive database migration.
-- Run against the Dream House Cinemas Neon database before deploying this branch.
ALTER TABLE "Enquiry"
  ADD COLUMN IF NOT EXISTS "adminNotes" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "followUpAt" TIMESTAMP(3);

ALTER TABLE "SiteSetting"
  ADD COLUMN IF NOT EXISTS "contactEmail" TEXT NOT NULL DEFAULT 'josedeepam@gmail.com',
  ADD COLUMN IF NOT EXISTS "phone" TEXT NOT NULL DEFAULT '+91 94961 54864',
  ADD COLUMN IF NOT EXISTS "whatsapp" TEXT NOT NULL DEFAULT '+91 70126 97994',
  ADD COLUMN IF NOT EXISTS "socialLinks" JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS "pageContent" JSONB NOT NULL DEFAULT '{}'::jsonb;
