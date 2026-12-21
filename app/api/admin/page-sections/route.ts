import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const sectionSchema = z.object({
  pageKey: z.string().trim().regex(/^[a-z][a-z0-9-]{1,39}$/),
  sectionKey: z.string().trim().regex(/^[a-z][a-z0-9-]{1,59}$/),
  type: z.enum(["hero", "text", "image", "gallery", "video", "cta", "split"]),
  content: z.record(z.string(), z.unknown()),
  sortOrder: z.number().int().min(0).max(10000).default(0),
  published: z.boolean().default(true),
});

export async function GET(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const pageKey = request.nextUrl.searchParams.get("pageKey");
  const sections = await db.pageSection.findMany({
    where: pageKey ? { pageKey } : undefined,
    orderBy: [{ pageKey: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ sections });
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = sectionSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid page section. Check the page, section, type and content fields." }, { status: 400 });
  }
  const data = {
    ...parsed.data,
    content: parsed.data.content as Prisma.InputJsonValue,
  };
  const section = await db.pageSection.upsert({
    where: { pageKey_sectionKey: { pageKey: data.pageKey, sectionKey: data.sectionKey } },
    create: data,
    update: { type: data.type, content: data.content, sortOrder: data.sortOrder, published: data.published },
  });
  return NextResponse.json({ section }, { status: 201 });
}
