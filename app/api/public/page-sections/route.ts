import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const pageKey = request.nextUrl.searchParams.get("pageKey");
  if (!pageKey || !/^[a-z][a-z0-9-]{1,39}$/.test(pageKey)) {
    return NextResponse.json({ error: "A valid pageKey is required." }, { status: 400 });
  }
  const sections = await db.pageSection.findMany({
    where: { pageKey, published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, pageKey: true, sectionKey: true, type: true, content: true, sortOrder: true },
  });
  return NextResponse.json({ sections }, { headers: { "Cache-Control": "no-store" } });
}
