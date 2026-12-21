import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const settings = await db.siteSetting.findUnique({ where: { id: "global" } });
  return NextResponse.json({ settings: settings ?? { locationName: "Kowdiar, Thiruvananthapuram", locationAddress: "Deepam, House No. D9A, PNRA, Sreekrishnaline, Kowdiar P.O., Thiruvananthapuram, Kerala 695003, India", mapUrl: "https://www.google.com/maps?q=8.5289537,76.9635173&z=17&hl=en" } });
}
