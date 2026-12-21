import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
const schema = z.object({
  locationName: z.string().trim().min(2).max(160),
  locationAddress: z.string().trim().min(2).max(500),
  mapUrl: z.string().url().max(2000),
  contactEmail: z.string().email().max(254),
  phone: z.string().trim().min(5).max(40),
  whatsapp: z.string().trim().min(5).max(40),
  socialLinks: z.record(z.string(), z.string().max(500)).default({}),
  pageContent: z.record(z.string(), z.unknown()).default({}),
});
export async function GET() {
  const denied = await requireAdmin(); if (denied) return denied;
  const settings = await db.siteSetting.findUnique({ where: { id: "global" } });
  return NextResponse.json({ settings });
}
export async function PUT(req: NextRequest) {
  const denied = await requireAdmin(); if (denied) return denied;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check all website settings fields." }, { status: 400 });
  const data = { ...parsed.data, socialLinks: parsed.data.socialLinks as Prisma.InputJsonValue, pageContent: parsed.data.pageContent as Prisma.InputJsonValue };
  const settings = await db.siteSetting.upsert({
    where: { id: "global" },
    create: { id: "global", ...data },
    update: data
  });
  return NextResponse.json({ settings });
}
