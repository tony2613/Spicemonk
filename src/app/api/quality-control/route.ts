import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const qcSchema = z.object({
  batchId: z.string().min(1),
  moisturePct: z.coerce.number().min(0).max(100),
  foreignMatterPct: z.coerce.number().min(0).max(100),
  colorAppearance: z.string().min(2).max(120),
  aflatoxinResult: z.string().min(2).max(120),
  pesticideResult: z.string().min(2).max(120),
  microbialResult: z.string().min(2).max(120),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
  notes: z.string().max(500).optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [inspections, batches] = await Promise.all([
    prisma.qualityInspection.findMany({
      include: {
        batch: { include: { product: { select: { name: true } } } },
        inspector: { select: { name: true } },
      },
      orderBy: { inspectedAt: "desc" },
    }),
    prisma.inventoryBatch.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { batchNumber: "asc" },
    }),
  ]);

  return NextResponse.json({ inspections, batches });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role === "VIEWER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = qcSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inspection data" }, { status: 400 });
  }

  const d = parsed.data;
  const inspection = await prisma.$transaction(async (tx) => {
    const created = await tx.qualityInspection.create({
      data: {
        batchId: d.batchId,
        inspectorId: session.userId,
        moisturePct: d.moisturePct,
        foreignMatterPct: d.foreignMatterPct,
        colorAppearance: d.colorAppearance,
        aflatoxinResult: d.aflatoxinResult,
        pesticideResult: d.pesticideResult,
        microbialResult: d.microbialResult,
        status: d.status,
        notes: d.notes || null,
      },
      include: { batch: { include: { product: true } }, inspector: { select: { name: true } } },
    });

    // Rejected batches are quarantined and locked from export allocation
    if (d.status === "REJECTED") {
      await tx.inventoryBatch.update({
        where: { id: d.batchId },
        data: { status: "QUARANTINE" },
      });
    } else if (d.status === "APPROVED") {
      await tx.inventoryBatch.update({
        where: { id: d.batchId },
        data: { status: "AVAILABLE" },
      });
    }

    await tx.activityLog.create({
      data: {
        userId: session.userId,
        action: d.status,
        entity: "QualityInspection",
        entityId: created.batch.batchNumber,
        details: `QC ${d.status} for ${created.batch.product.name} batch ${created.batch.batchNumber}`,
      },
    });

    return created;
  });

  return NextResponse.json({ inspection }, { status: 201 });
}
