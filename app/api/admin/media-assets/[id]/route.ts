import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };
const schema = z.object({
  filename: z.string().trim().min(1).max(180).optional(),
  url: z.string().url().max(2000).refine((value) => value.startsWith("https://"), "Only HTTPS media URLs are allowed.").optional(),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"]).optional(),
  altText: z.string().max(500).optional(),
  folder: z.string().trim().min(1).max(80).optional(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export async function PATCH(request: NextRequest, context: Context) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid media asset update." }, { status: 400 });
  try {
    const asset = await db.mediaAsset.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ asset: { ...asset, sizeBytes: asset.sizeBytes.toString() } });
  } catch {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  try {
    await db.mediaAsset.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }
}
