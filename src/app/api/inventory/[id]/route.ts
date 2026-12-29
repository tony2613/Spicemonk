import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const updateSchema = z.object({
  grade: z.string().min(1).optional(),
  quantityKg: z.coerce.number().nonnegative().optional(),
  availableKg: z.coerce.number().nonnegative().optional(),
  status: z.enum(["AVAILABLE", "LOW_STOCK", "QUARANTINE", "RESERVED", "DEPLETED"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role === "VIEWER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update" }, { status: 400 });

  const batch = await prisma.inventoryBatch.update({
    where: { id },
    data: parsed.data,
    include: { product: true, supplier: true, warehouse: true },
  });

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "UPDATED",
      entity: "InventoryBatch",
      entityId: batch.batchNumber,
      details: `Updated batch ${batch.batchNumber} (${batch.status})`,
    },
  });

  return NextResponse.json({ batch });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["SUPER_ADMIN", "ADMIN"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const deleted = await prisma.inventoryBatch.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "DELETED",
      entity: "InventoryBatch",
      entityId: deleted.batchNumber,
      details: `Deleted inventory batch ${deleted.batchNumber}`,
    },
  });

  return NextResponse.json({ ok: true });
}
