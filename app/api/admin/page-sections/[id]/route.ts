import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

const updateSchema = z.object({
  sectionKey: z.string().trim().regex(/^[a-z][a-z0-9-]{1,59}$/).optional(),
  type: z.enum(["hero", "text", "image", "gallery", "video", "cta", "split"]).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
  sortOrder: z.number().int().min(0).max(10000).optional(),
  published: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, { message: "At least one field is required." });

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid page section update." }, { status: 400 });
  try {
    const data = {
      ...parsed.data,
      ...(parsed.data.content ? { content: parsed.data.content as Prisma.InputJsonValue } : {}),
    };
    const section = await db.pageSection.update({ where: { id }, data });
    return NextResponse.json({ section });
  } catch {
    return NextResponse.json({ error: "Page section not found." }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  try {
    await db.pageSection.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Page section not found." }, { status: 404 });
  }
}
