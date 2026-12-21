-- Phase 2 CMS foundation: structured page sections and media library metadata.
-- Apply only to the isolated preview database after reviewing the migration.
CREATE TABLE IF NOT EXISTS "PageSection" (
  "id" TEXT NOT NULL,
  "pageKey" TEXT NOT NULL,
  "sectionKey" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "content" JSONB NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "published" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PageSection_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "PageSection_pageKey_sectionKey_key"
  ON "PageSection"("pageKey", "sectionKey");
CREATE INDEX IF NOT EXISTS "PageSection_pageKey_published_sortOrder_idx"
  ON "PageSection"("pageKey", "published", "sortOrder");

CREATE TABLE IF NOT EXISTS "MediaAsset" (
  "id" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" BIGINT NOT NULL,
  "altText" TEXT NOT NULL DEFAULT '',
  "folder" TEXT NOT NULL DEFAULT 'general',
  "storageProvider" TEXT NOT NULL DEFAULT 'external',
  "storageKey" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "MediaAsset_folder_createdAt_idx"
  ON "MediaAsset"("folder", "createdAt");
CREATE INDEX IF NOT EXISTS "MediaAsset_mimeType_idx"
  ON "MediaAsset"("mimeType");
