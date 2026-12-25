import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
const defaults = {
  locationName: "Kowdiar, Thiruvananthapuram",
  locationAddress: "Deepam, House no D9A, PNRA, Sreekrishnaline, Kowdiar PO, 695003",
  mapUrl: "https://maps.app.goo.gl/TkfaZey3iYGXfPVy6?g_st=ac",
  contactEmail: "josedeepam@gmail.com",
  phone: "+91 94961 54864",
  whatsapp: "+91 70126 97994",
  socialLinks: {},
  pageContent: {},
};
export async function GET() {
  const settings = await db.siteSetting.findUnique({ where: { id: "global" } });
  return NextResponse.json({ settings: settings ?? defaults });
}
