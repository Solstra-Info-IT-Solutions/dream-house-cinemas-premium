import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(7).max(30),
  subject: z.string().trim().max(160).optional(),
  message: z.string().trim().max(5000).optional(),
  equipmentIds: z.array(z.string().min(1)).max(50).default([])
});

export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please check the contact details." }, { status: 400 });

    const data = parsed.data;
    const uniqueIds = [...new Set(data.equipmentIds)];
    const items = uniqueIds.length
      ? await db.equipmentItem.findMany({ where: { id: { in: uniqueIds }, active: true }, select: { name: true } })
      : [];
    if (items.length !== uniqueIds.length) {
      return NextResponse.json({ error: "One or more selected equipment items are unavailable." }, { status: 400 });
    }

    const siteSettings = await db.siteSetting.findUnique({ where: { id: "global" }, select: { contactEmail: true } });
    const recipient = siteSettings?.contactEmail || process.env.CONTACT_TO_EMAIL || "josedeepam@gmail.com";
    const smtpUser = process.env.GMAIL_SMTP_USER || "josedeepam@gmail.com";
    const smtpPassword = process.env.GMAIL_APP_PASSWORD;
    const emailConfigured = Boolean(smtpUser && smtpPassword);
    if (!emailConfigured) {
      return NextResponse.json({ ok: true, emailConfigured: false, emailSent: false }, { status: 201 });
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: smtpUser, pass: smtpPassword }
    });
    const selected = items.map(item => item.name).join(", ") || "No equipment selected";
    await transporter.sendMail({
      from: { name: "Dream House Cinemas", address: smtpUser },
      to: recipient,
      replyTo: data.email,
      subject: data.subject || "Website contact message",
      text: [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone}`,
        `Equipment: ${selected}`,
        "",
        "Message:",
        data.message || "-"
      ].join("\n")
    });

    return NextResponse.json({ ok: true, emailConfigured: true, emailSent: true }, { status: 201 });
  } catch (error) {
    console.error("Contact message delivery failed", error);
    return NextResponse.json({ error: "We could not send your message. Please try again or contact us directly." }, { status: 500 });
  }
}
