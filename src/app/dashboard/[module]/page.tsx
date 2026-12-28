import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";

const modulePhases: Record<string, { title: string; phase: string; desc: string }> = {
  inventory: {
    title: "Inventory Management",
    phase: "Phase 2",
    desc: "Batch-level spice stock tracking, warehouse locations, unit conversions, movement history, and low-stock alerts.",
  },
  procurement: {
    title: "Procurement",
    phase: "Phase 2",
    desc: "Purchase orders, received quantities, procurement costs, and pending supplier deliveries.",
  },
  suppliers: {
    title: "Supplier Management",
    phase: "Phase 2",
    desc: "Supplier profiles, supplied spices, purchase history, payment logs, and on-time performance.",
  },
  "quality-control": {
    title: "Quality Control",
    phase: "Phase 2",
    desc: "Lab inspection records (moisture, foreign matter, aflatoxin, pesticide MRL), PDF uploads, and export allocation lock.",
  },
  "export-orders": {
    title: "Export Orders",
    phase: "Phase 3",
    desc: "Order lifecycle management, batch allocation, multi-currency pricing, and transactional stock reservation.",
  },
  buyers: {
    title: "Buyer Management",
    phase: "Phase 3",
    desc: "International buyer profiles, shipping/billing addresses, order history, and payment tracking.",
  },
  documents: {
    title: "Export Documents",
    phase: "Phase 3",
    desc: "Server-side PDF generation for invoices, packing lists, COAs, and external certificate uploads.",
  },
  shipments: {
    title: "Shipments",
    phase: "Phase 4",
    desc: "9-stage shipment tracking timeline, container assignment, and manual/API tracking updates.",
  },
  logistics: {
    title: "Logistics & Warehouses",
    phase: "Phase 4",
    desc: "Interactive global route maps and warehouse temperature/humidity monitoring.",
  },
  analytics: {
    title: "Analytics & BI",
    phase: "Phase 5",
    desc: "Revenue vs. profit breakdown, product/country analytics, date filters, and report exports.",
  },
  "ai-assistant": {
    title: "AI Business Assistant",
    phase: "Phase 5",
    desc: "Grounded backend LLM assistant answering real-time questions about inventory, orders, and shipments.",
  },
  settings: {
    title: "System Settings",
    phase: "Phase 5",
    desc: "User management, RBAC permissions, company profile, and integration credentials.",
  },
};

export default async function ModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const info = modulePhases[module] || {
    title: module.replaceAll("-", " "),
    phase: "Upcoming Phase",
    desc: "This module is scheduled in our phased implementation roadmap.",
  };

  return (
    <div className="mx-auto max-w-2xl py-12">
      <div className="card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7c4d2b]/10 text-[#7c4d2b]">
          <Layers className="h-6 w-6" />
        </div>
        <span className="mt-4 inline-block rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[#7c4d2b]">
          Scheduled for {info.phase}
        </span>
        <h1 className="mt-3 text-2xl font-semibold capitalize">{info.title}</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">{info.desc}</p>
        <p className="mt-4 text-xs text-[var(--text-muted)]">
          The relational database tables for this module are already created and seeded in Phase 1.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#7c4d2b] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#633c20]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Overview
        </Link>
      </div>
    </div>
  );
}
