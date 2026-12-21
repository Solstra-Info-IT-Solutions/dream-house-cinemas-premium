import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const denied = await requireAdmin(); if (denied) return denied;
  const params = request.nextUrl.searchParams;
  const status = params.get("status");
  const search = params.get("search")?.trim();
  const where = {
    ...(status && status !== "ALL" ? { status } : {}),
    ...(search ? { OR: [
      { name: { contains: search, mode: "insensitive" as const } },
      { email: { contains: search, mode: "insensitive" as const } },
      { phone: { contains: search, mode: "insensitive" as const } },
      { subject: { contains: search, mode: "insensitive" as const } },
      { message: { contains: search, mode: "insensitive" as const } },
    ] } : {}),
  };
  const enquiries = await db.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, include: { equipment: { include: { equipment: true } } }, take: 500 });
  return NextResponse.json({ enquiries });
}
