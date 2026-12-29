import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createBatchSchema = z.object({
  batchNumber: z.string().min(2).max(40),
  productId: z.string().min(1),
  supplierId: z.string().min(1),
  warehouseId: z.string().min(1),
  grade: z.string().min(1).max(60),
  quantityKg: z.coerce.number().positive(),
  unit: z.string().default("kg"),
  procurementDate: z.string(),
  expiryDate: z.string(),
  reorderLevelKg: z.coerce.number().nonnegative().default(1000),
});

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  const status = req.nextUrl.searchParams.get("status")?.trim() || "";

  const [batches, products, suppliers, warehouses] = await Promise.all([
    prisma.inventoryBatch.findMany({
      where: {
        ...(status && status !== "ALL" ? { status } : {}),
        ...(q
          ? {
              OR: [
                { batchNumber: { contains: q } },
                { grade: { contains: q } },
                { product: { name: { contains: q } } },
              ],
            }
          : {}),
      },
      include: {
        product: { select: { id: true, name: true, category: true } },
        supplier: { select: { id: true, name: true } },
        warehouse: { select: { id: true, name: true, code: true } },
        inspections: { orderBy: { inspectedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.supplier.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.warehouse.findMany({ select: { id: true, name: true, code: true }, orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ batches, products, suppliers, warehouses });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role === "VIEWER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const parsed = createBatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid batch details", issues: parsed.error.flatten() }, { status: 400 });
    }

    const d = parsed.data;
    const status = d.quantityKg <= d.reorderLevelKg ? "LOW_STOCK" : "AVAILABLE";

    const batch = await prisma.$transaction(async (tx) => {
      const created = await tx.inventoryBatch.create({
        data: {
          batchNumber: d.batchNumber.toUpperCase().trim(),
          productId: d.productId,
          supplierId: d.supplierId,
          warehouseId: d.warehouseId,
          grade: d.grade,
          quantityKg: d.quantityKg,
          availableKg: d.quantityKg,
          reservedKg: 0,
          unit: d.unit,
          procurementDate: new Date(d.procurementDate),
          expiryDate: new Date(d.expiryDate),
          reorderLevelKg: d.reorderLevelKg,
          status,
        },
        include: { product: true, supplier: true, warehouse: true },
      });

      await tx.inventoryMovement.create({
        data: {
          batchId: created.id,
          type: "INBOUND",
          quantityKg: d.quantityKg,
          reference: created.batchNumber,
          notes: "Initial stock batch added",
        },
      });

      await tx.activityLog.create({
        data: {
          userId: session.userId,
          action: "CREATED",
          entity: "InventoryBatch",
          entityId: created.batchNumber,
          details: `Added ${d.quantityKg} kg of ${created.product.name} (${d.grade})`,
        },
      });

      return created;
    });

    return NextResponse.json({ batch }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create batch";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
