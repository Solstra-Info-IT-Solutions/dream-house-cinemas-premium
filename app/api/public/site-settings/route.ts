import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
const defaults = {
  locationName: "Kowdiar, Thiruvananthapuram",
  locationAddress: "Deepam, House No. D9A, PNRA, Sreekrishnaline, Kowdiar P.O., Thiruvananthapuram, Kerala 695003, India",
  mapUrl: "https://www.google.com/maps?q=8.5289537,76.9635173&z=17&hl=en",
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
