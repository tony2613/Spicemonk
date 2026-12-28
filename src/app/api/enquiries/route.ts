import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const enquirySchema = z.object({
  name: z.string().min(2).max(120),
  company: z.string().max(150).optional().or(z.literal("")),
  email: z.string().email(),
  phone: z.string().max(40).optional().or(z.literal("")),
  country: z.string().max(80).optional().or(z.literal("")),
  productName: z.string().max(120).optional().or(z.literal("")),
  quantityMt: z.string().max(40).optional().or(z.literal("")),
  message: z.string().min(10).max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your form details and try again.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        name: parsed.data.name,
        company: parsed.data.company || null,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        country: parsed.data.country || null,
        productName: parsed.data.productName || null,
        quantityMt: parsed.data.quantityMt || null,
        message: parsed.data.message,
      },
    });

    await prisma.notification.create({
      data: {
        title: "New Export Enquiry",
        message: `${parsed.data.name}${parsed.data.company ? ` (${parsed.data.company})` : ""} enquired about ${parsed.data.productName || "spice exports"}.`,
        severity: "INFO",
      },
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/enquiries error:", err);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
