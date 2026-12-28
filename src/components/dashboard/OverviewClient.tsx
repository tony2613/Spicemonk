"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Calendar,
  Droplets,
  MapPin,
  Package,
  Ship,
  Thermometer,
  Truck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Container3D } from "./Container3D";
import { formatCurrency, formatDate } from "@/lib/format";

interface OverviewData {
  kpis: {
    totalInventoryMt: number;
    availableInventoryMt: number;
    activeOrdersCount: number;
    activeShipmentsCount: number;
    monthlyRevenueUsd: number;
    pendingPaymentsUsd: number;
    upcomingShipmentsCount: number;
    productCount: number;
  };
  containers: Array<{
    id: string;
    containerNumber: string;
    type: string;
    tareWeightKg: number;
    maxPayloadKg: number;
    utilizationPct: number;
    healthPct: number;
    temperatureC: number;
    humidityPct: number;
    status: string;
    lastInspection: string;
  }>;
  shipments: Array<{
    id: string;
    shipmentCode: string;
    containerId: string;
    originPort: string;
    destinationPort: string;
    destinationCountry: string;
    cargoDescription: string;
    cargoWeightKg: number;
    status: string;
    progressPct: number;
    eta: string;
    container: { containerNumber: string; type: string };
    order: { orderNumber: string; buyer: { companyName: string } };
  }>;
  activities: Array<{
    id: string;
    action: string;
    entity: string;
    details: string;
    createdAt: string;
  }>;
  performanceBars: Array<{ name: string; fullName: string; tons: number }>;
}

const statusColors: Record<string, string> = {
  IN_TRANSIT: "bg-[#7c4d2b]/10 text-[#7c4d2b]",
  ACTIVE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  AT_ORIGIN_PORT: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  LOADED_ON_VESSEL: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  CUSTOMS_CLEARANCE: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  DELAYED: "bg-red-500/10 text-red-600 dark:text-red-400",
  DELIVERED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
};

export function OverviewClient() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard/overview")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch dashboard data");
        return res.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="card p-8 text-center text-sm text-red-600">{error}</div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card h-96 animate-pulse lg:col-span-3" />
        <div className="card h-96 animate-pulse lg:col-span-6" />
        <div className="card h-96 animate-pulse lg:col-span-3" />
      </div>
    );
  }

  const container = data.containers[activeIdx] || data.containers[0];
  const linkedShipment = data.shipments.find((s) => s.containerId === container?.id);

  return (
    <div className="space-y-5">
      {/* Main 3-column layout matching reference image */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-4 xl:col-span-3">
          <div className="px-1">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              <span className="text-[#7c4d2b]">AI</span> Smart <br />
              Logistics Hub
            </h1>
          </div>

          {/* 2x2 Metric Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="card p-4">
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <Activity className="h-4 w-4" />
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
              <div className="mt-3 text-xs text-[var(--text-muted)]">Container Health</div>
              <div className="mt-0.5 text-xl font-semibold">{container?.healthPct ?? 0}%</div>
            </div>
            <div className="card p-4">
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <Thermometer className="h-4 w-4" />
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
              <div className="mt-3 text-xs text-[var(--text-muted)]">Temperature</div>
              <div className="mt-0.5 text-xl font-semibold">{container?.temperatureC ?? 0}°C</div>
            </div>
            <div className="card p-4">
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <Droplets className="h-4 w-4" />
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
              <div className="mt-3 text-xs text-[var(--text-muted)]">Humidity</div>
              <div className="mt-0.5 text-xl font-semibold">{container?.humidityPct ?? 0}%</div>
            </div>
            <div className="card p-4">
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <Calendar className="h-4 w-4" />
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
              <div className="mt-3 text-xs text-[var(--text-muted)]">Last Inspection</div>
              <div className="mt-0.5 text-sm font-semibold">
                {container ? formatDate(container.lastInspection) : "—"}
              </div>
            </div>
          </div>

          {/* Container Information Card */}
          <div className="card p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
              <Truck className="h-3.5 w-3.5 text-[#7c4d2b]" />
              Container Information
            </div>
            <div className="mt-2 text-lg font-semibold tracking-tight">
              #{container?.containerNumber}
            </div>
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-[var(--border)] pb-2">
                <span className="text-[var(--text-muted)]">Type</span>
                <span className="font-medium">{container?.type}</span>
              </div>
              <div className="flex justify-between border-b border-[var(--border)] pb-2">
                <span className="text-[var(--text-muted)]">Tare Weight</span>
                <span className="font-medium">{container?.tareWeightKg.toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between border-b border-[var(--border)] pb-2">
                <span className="text-[var(--text-muted)]">Max Payload</span>
                <span className="font-medium">{container?.maxPayloadKg.toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between border-b border-[var(--border)] pb-2">
                <span className="text-[var(--text-muted)]">Utilization</span>
                <span className="font-semibold text-[#7c4d2b]">{container?.utilizationPct}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Destination</span>
                <span className="font-medium">{linkedShipment?.destinationPort || "Kochi Hub"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER COLUMN */}
        <div className="flex flex-col gap-4 xl:col-span-6">
          <div className="card flex-1 p-5">
            {container && (
              <Container3D
                container={{
                  containerNumber: container.containerNumber,
                  type: container.type,
                  status: linkedShipment?.status || container.status,
                  utilizationPct: container.utilizationPct,
                  cargoDescription: linkedShipment?.cargoDescription,
                  destinationPort: linkedShipment?.destinationPort,
                }}
                onPrev={() =>
                  setActiveIdx((i) => (i - 1 + data.containers.length) % data.containers.length)
                }
                onNext={() => setActiveIdx((i) => (i + 1) % data.containers.length)}
              />
            )}
          </div>

          {/* Bottom Row: Performance Chart + Route Map */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Inventory by Spice (MT)</h2>
                <span className="text-[11px] text-[var(--text-muted)]">Live DB</span>
              </div>
              <div className="mt-4 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.performanceBars}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid var(--border)",
                        background: "var(--surface)",
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="tons" radius={[8, 8, 4, 4]}>
                      {data.performanceBars.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={idx === 0 ? "#7c4d2b" : idx === 1 ? "#94a3b8" : "#cbd5e1"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card flex flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                  <MapPin className="h-4 w-4 text-[#7c4d2b]" />
                  Active Export Routes
                </h2>
                <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                  Manual Tracking
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {data.shipments.slice(0, 3).map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span>{s.originPort.split(" ")[0]} → {s.destinationCountry}</span>
                      <span className="text-[#7c4d2b]">{s.progressPct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                      <div
                        className="h-full rounded-full bg-[#7c4d2b]"
                        style={{ width: `${s.progressPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Recent Containers / Shipments */}
        <div className="xl:col-span-3">
          <div className="card flex h-full flex-col p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Ship className="h-4 w-4 text-[#7c4d2b]" />
                Recent Shipments
              </h2>
              <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]">
                {data.shipments.length} Active
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {data.shipments.map((s) => {
                const isSelected = container?.id === s.containerId;
                const badgeClass = statusColors[s.status] || "bg-gray-500/10 text-gray-600";
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      const idx = data.containers.findIndex((c) => c.id === s.containerId);
                      if (idx >= 0) setActiveIdx(idx);
                    }}
                    className={`w-full rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-[#7c4d2b] bg-[#7c4d2b]/5"
                        : "border-[var(--border)] bg-[var(--surface-muted)] hover:border-[#7c4d2b]/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{s.container.containerNumber}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeClass}`}>
                        {s.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {s.container.type} • {s.destinationPort}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                      <span>ETA: {formatDate(s.eta)}</span>
                      <span className="font-semibold text-[var(--text)]">{s.progressPct}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                      <div
                        className="h-full rounded-full bg-[#7c4d2b]"
                        style={{ width: `${s.progressPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Business Overview KPI Strip (calculated from DB) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: "Total Inventory", value: `${data.kpis.totalInventoryMt} MT` },
          { label: "Active Export Orders", value: `${data.kpis.activeOrdersCount}` },
          { label: "Active Shipments", value: `${data.kpis.activeShipmentsCount}` },
          { label: "Monthly Export Revenue", value: formatCurrency(data.kpis.monthlyRevenueUsd) },
          { label: "Pending Payments", value: formatCurrency(data.kpis.pendingPaymentsUsd) },
          { label: "Upcoming Shipments", value: `${data.kpis.upcomingShipmentsCount}` },
        ].map((kpi) => (
          <div key={kpi.label} className="card p-4">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">{kpi.label}</div>
            <div className="mt-1.5 text-lg font-semibold tracking-tight">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Recent Activity Log */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Package className="h-4 w-4 text-[#7c4d2b]" />
            Recent Operational Activity
          </h2>
          <span className="text-xs text-[var(--text-muted)]">Audit Log</span>
        </div>
        <div className="mt-4 divide-y divide-[var(--border)]">
          {data.activities.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
              <div>
                <span className="font-semibold text-[#7c4d2b]">{a.action}</span>{" "}
                <span className="text-[var(--text-muted)]">• {a.entity} —</span>{" "}
                <span>{a.details}</span>
              </div>
              <span className="text-[var(--text-muted)]">{formatDate(a.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
