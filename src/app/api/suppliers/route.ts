import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const supplierSchema = z.object({
  code: z.string().min(2).max(20),
  name: z.string().min(2).max(120),
  contactPerson: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(5).max(40),
  address: z.string().min(4).max(240),
  region: z.string().min(2).max(80),
  rating: z.coerce.number().min(1).max(5).default(4.5),
  onTimeRatePct: z.coerce.number().min(0).max(100).default(92),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const suppliers = await prisma.supplier.findMany({
    include: {
      _count: { select: { batches: true, purchaseOrders: true } },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ suppliers });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role === "VIEWER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = supplierSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid supplier details" }, { status: 400 });
  }

  try {
    const supplier = await prisma.supplier.create({
      data: { ...parsed.data, code: parsed.data.code.toUpperCase().trim() },
    });
    await prisma.activityLog.create({
      data: {
        userId: session.userId,
        action: "CREATED",
        entity: "Supplier",
        entityId: supplier.code,
        details: `Added supplier ${supplier.name} (${supplier.region})`,
      },
    });
    return NextResponse.json({ supplier }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create supplier";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
