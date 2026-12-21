import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const schema = z.object({
  filename: z.string().trim().min(1).max(180),
  url: z.string().url().max(2000).refine((value) => value.startsWith("https://"), "Only HTTPS media URLs are allowed."),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"]),
  altText: z.string().max(500).default(""),
  folder: z.string().trim().min(1).max(80).default("general"),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const assets = await db.mediaAsset.findMany({ orderBy: [{ folder: "asc" }, { createdAt: "desc" }] });
  return NextResponse.json({ assets: assets.map((asset) => ({ ...asset, sizeBytes: asset.sizeBytes.toString() })) });
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid HTTPS media URL, asset name and image type." }, { status: 400 });
  const asset = await db.mediaAsset.create({
    data: { ...parsed.data, sizeBytes: BigInt(0), storageProvider: "external" },
  });
  return NextResponse.json({ asset: { ...asset, sizeBytes: asset.sizeBytes.toString() } }, { status: 201 });
}
