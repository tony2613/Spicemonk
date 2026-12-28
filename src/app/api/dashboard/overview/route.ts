import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [batches, orders, shipments, containers, notifications, activities, products, payments] =
      await Promise.all([
        prisma.inventoryBatch.findMany({ include: { product: true } }),
        prisma.exportOrder.findMany({ include: { buyer: true } }),
        prisma.shipment.findMany({
          include: { container: true, order: { include: { buyer: true } } },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.container.findMany({ orderBy: { containerNumber: "asc" } }),
        prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
        prisma.activityLog.findMany({
          include: { user: { select: { name: true, role: true } } },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.product.findMany({ select: { id: true, name: true, category: true } }),
        prisma.payment.findMany({ where: { status: "COMPLETED" } }),
      ]);

    const totalInventoryKg = batches.reduce((sum, b) => sum + b.quantityKg, 0);
    const availableInventoryKg = batches.reduce((sum, b) => sum + b.availableKg, 0);
    const activeOrdersCount = orders.filter(
      (o) => !["COMPLETED", "CANCELLED"].includes(o.status)
    ).length;
    const activeShipmentsCount = shipments.filter((s) => s.status !== "DELIVERED").length;
    const monthlyRevenueUsd = orders.reduce((sum, o) => sum + o.totalValueUsd, 0);
    const collectedUsd = payments.reduce((sum, p) => sum + p.amountUsd, 0);
    const pendingPaymentsUsd = Math.max(0, monthlyRevenueUsd - collectedUsd);
    const upcomingShipmentsCount = shipments.filter((s) =>
      ["PREPARING", "CONTAINER_STUFFING", "AT_ORIGIN_PORT", "LOADED_ON_VESSEL"].includes(s.status)
    ).length;

    // Inventory distribution by product
    const byProduct = new Map<string, number>();
    for (const b of batches) {
      byProduct.set(b.product.name, (byProduct.get(b.product.name) ?? 0) + b.quantityKg);
    }
    const performanceBars = Array.from(byProduct.entries())
      .map(([name, qtyKg]) => ({
        name: name.length > 10 ? name.slice(0, 10) : name,
        fullName: name,
        tons: Number((qtyKg / 1000).toFixed(1)),
      }))
      .sort((a, b) => b.tons - a.tons)
      .slice(0, 5);

    return NextResponse.json({
      kpis: {
        totalInventoryMt: Number((totalInventoryKg / 1000).toFixed(1)),
        availableInventoryMt: Number((availableInventoryKg / 1000).toFixed(1)),
        activeOrdersCount,
        activeShipmentsCount,
        monthlyRevenueUsd,
        pendingPaymentsUsd,
        upcomingShipmentsCount,
        productCount: products.length,
      },
      containers,
      shipments,
      notifications,
      activities,
      performanceBars,
    });
  } catch (err) {
    console.error("GET /api/dashboard/overview error:", err);
    return NextResponse.json({ error: "Failed to load dashboard overview" }, { status: 500 });
  }
}
