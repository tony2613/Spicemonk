import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const poSchema = z.object({
  poNumber: z.string().min(2).max(40),
  supplierId: z.string().min(1),
  productId: z.string().min(1),
  quantityKg: z.coerce.number().positive(),
  unitCostUsd: z.coerce.number().positive(),
  expectedDate: z.string(),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [purchaseOrders, suppliers, products] = await Promise.all([
    prisma.purchaseOrder.findMany({
      include: {
        supplier: { select: { id: true, name: true, code: true } },
        product: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.supplier.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.product.findMany({ select: { id: true, name: true, pricePerKgUsd: true }, orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ purchaseOrders, suppliers, products });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role === "VIEWER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = poSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid purchase order details" }, { status: 400 });
  }

  const d = parsed.data;
  try {
    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber: d.poNumber.toUpperCase().trim(),
        supplierId: d.supplierId,
        productId: d.productId,
        quantityKg: d.quantityKg,
        unitCostUsd: d.unitCostUsd,
        totalCostUsd: d.quantityKg * d.unitCostUsd,
        expectedDate: new Date(d.expectedDate),
        status: "ORDERED",
      },
      include: { supplier: true, product: true },
    });

    await prisma.activityLog.create({
      data: {
        userId: session.userId,
        action: "CREATED",
        entity: "PurchaseOrder",
        entityId: po.poNumber,
        details: `Created PO for ${d.quantityKg} kg ${po.product.name} from ${po.supplier.name}`,
      },
    });

    return NextResponse.json({ purchaseOrder: po }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create PO";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
