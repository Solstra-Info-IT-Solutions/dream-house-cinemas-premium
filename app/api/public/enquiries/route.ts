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
    if (!parsed.success) return NextResponse.json({ error: "Please check the enquiry details." }, { status: 400 });
    const data = parsed.data;
    const uniqueIds = [...new Set(data.equipmentIds)];
    const items = uniqueIds.length ? await db.equipmentItem.findMany({ where: { id: { in: uniqueIds }, active: true }, select: { id: true } }) : [];
    if (items.length !== uniqueIds.length) return NextResponse.json({ error: "One or more selected equipment items are unavailable." }, { status: 400 });

    const enquiry = await db.enquiry.create({
      data: { name: data.name, email: data.email, phone: data.phone, subject: data.subject || "Website enquiry", message: data.message || "", equipment: { create: items.map(item => ({ equipmentId: item.id })) } },
      include: { equipment: { include: { equipment: true } } }
    });

    const siteSettings = await db.siteSetting.findUnique({ where: { id: "global" }, select: { contactEmail: true } });
    const recipient = siteSettings?.contactEmail || process.env.ENQUIRY_TO_EMAIL || "josedeepam@gmail.com";
    const smtpUser = process.env.GMAIL_SMTP_USER || "josedeepam@gmail.com";
    const smtpPassword = process.env.GMAIL_APP_PASSWORD;
    const emailConfigured = Boolean(smtpUser && smtpPassword);
    let emailSent = false;

    if (emailConfigured) {
      try {
        const transporter = nodemailer.createTransport({
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          auth: { user: smtpUser, pass: smtpPassword }
        });
        const selected = enquiry.equipment.map(row => row.equipment.name).join(", ") || "No equipment selected";
        await transporter.sendMail({
          from: { name: "Dream House Cinemas", address: smtpUser },
          to: recipient,
          replyTo: data.email,
          subject: `Website enquiry: ${enquiry.subject}`,
          text: [
            `Name: ${data.name}`,
            `Email: ${data.email}`,
            `Phone: ${data.phone}`,
            `Equipment: ${selected}`,
            "",
            "Message:",
            data.message || "-",
            "",
            `Enquiry ID: ${enquiry.id}`
          ].join("\\n")
        });
        emailSent = true;
      } catch (mailError) {
        console.error("Gmail SMTP email delivery failed", mailError);
        return NextResponse.json({ ok: true, enquiryId: enquiry.id, emailConfigured, emailSent: false, emailError: "Enquiry saved, but email notification could not be sent. Please check Gmail SMTP settings." }, { status: 201 });
      }
    }

    return NextResponse.json({ ok: true, enquiryId: enquiry.id, emailConfigured, emailSent }, { status: 201 });
  } catch (error) {
    console.error("Enquiry submission failed", error);
    return NextResponse.json({ error: "We could not submit your enquiry. Please try again." }, { status: 500 });
  }
}
