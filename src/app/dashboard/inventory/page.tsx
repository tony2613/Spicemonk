"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Box, Plus, Search, Trash2, X } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/format";

interface Batch {
  id: string;
  batchNumber: string;
  grade: string;
  quantityKg: number;
  availableKg: number;
  reservedKg: number;
  status: string;
  procurementDate: string;
  expiryDate: string;
  product: { id: string; name: string; category: string };
  supplier: { id: string; name: string };
  warehouse: { id: string; name: string; code: string };
  inspections: Array<{ status: string }>;
}

interface Option {
  id: string;
  name: string;
}

const statusStyle: Record<string, string> = {
  AVAILABLE: "bg-[#2f6f4e]/10 text-[#2f6f4e] dark:text-[#4ea578]",
  LOW_STOCK: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  QUARANTINE: "bg-red-500/10 text-red-600 dark:text-red-400",
  RESERVED: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  DEPLETED: "bg-zinc-500/10 text-zinc-500",
};

export default function InventoryPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [products, setProducts] = useState<Option[]>([]);
  const [suppliers, setSuppliers] = useState<Option[]>([]);
  const [warehouses, setWarehouses] = useState<Option[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    batchNumber: "",
    productId: "",
    supplierId: "",
    warehouseId: "",
    grade: "",
    quantityKg: "",
    procurementDate: new Date().toISOString().slice(0, 10),
    expiryDate: new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10),
    reorderLevelKg: "1000",
  });

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    const res = await fetch(`/api/inventory?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setBatches(data.batches);
      setProducts(data.products);
      setSuppliers(data.suppliers);
      setWarehouses(data.warehouses);
      if (!form.productId && data.products[0]) {
        setForm((f) => ({
          ...f,
          productId: data.products[0]?.id || "",
          supplierId: data.suppliers[0]?.id || "",
          warehouseId: data.warehouses[0]?.id || "",
        }));
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to add batch");
      return;
    }
    setShowAdd(false);
    setForm((f) => ({ ...f, batchNumber: "", grade: "", quantityKg: "" }));
    setMsg("Batch added to inventory.");
    load();
  }

  async function handleDelete(id: string, batchNumber: string) {
    if (!confirm(`Delete inventory batch ${batchNumber}?`)) return;
    const res = await fetch(`/api/inventory/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMsg(`Deleted batch ${batchNumber}.`);
      load();
    }
  }

  const totalKg = batches.reduce((s, b) => s + b.quantityKg, 0);
  const availKg = batches.reduce((s, b) => s + b.availableKg, 0);
  const lowCount = batches.filter((b) => b.status === "LOW_STOCK").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Box className="h-6 w-6 text-[#7c4d2b]" />
            Inventory Management
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Track spice batches, grades, warehouse locations, and stock movements.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#633c20]"
        >
          <Plus className="h-4 w-4" />
          Add Batch
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#2f6f4e]/30 bg-[#2f6f4e]/10 px-4 py-2.5 text-xs font-medium text-[#2f6f4e] dark:text-[#4ea578]">
          {msg}
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <div className="text-xs text-[var(--text-muted)]">Total Stock</div>
          <div className="mt-1 text-2xl font-semibold">{(totalKg / 1000).toFixed(1)} MT</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-[var(--text-muted)]">Available for Allocation</div>
          <div className="mt-1 text-2xl font-semibold text-[#2f6f4e] dark:text-[#4ea578]">
            {(availKg / 1000).toFixed(1)} MT
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            Low Stock Batches
          </div>
          <div className="mt-1 text-2xl font-semibold">{lowCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            placeholder="Search batch #, spice, or grade..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--surface-muted)] py-1.5 pl-9 pr-4 text-xs outline-none focus:border-[#7c4d2b]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-1.5 text-xs outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="LOW_STOCK">Low Stock</option>
          <option value="QUARANTINE">Quarantine</option>
          <option value="RESERVED">Reserved</option>
        </select>
        <button
          onClick={load}
          className="rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs font-medium hover:border-[#7c4d2b]"
        >
          Apply
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">Batch #</th>
              <th className="px-4 py-3">Spice & Grade</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">Total (kg)</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3">QC</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-[var(--text-muted)]">Loading inventory...</td></tr>
            ) : batches.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-[var(--text-muted)]">No batches found.</td></tr>
            ) : (
              batches.map((b) => (
                <tr key={b.id} className="hover:bg-[var(--surface-muted)]/60">
                  <td className="px-4 py-3 font-semibold">{b.batchNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{b.product.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{b.grade}</div>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{b.warehouse.code}</td>
                  <td className="px-4 py-3 font-medium">{formatNumber(b.quantityKg)}</td>
                  <td className="px-4 py-3 font-semibold text-[#2f6f4e] dark:text-[#4ea578]">
                    {formatNumber(b.availableKg)}
                  </td>
                  <td className="px-4 py-3">{b.inspections[0]?.status || "PENDING"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${statusStyle[b.status] || ""}`}>
                      {b.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{formatDate(b.expiryDate)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(b.id, b.batchNumber)}
                      title="Delete batch"
                      className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Batch Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleCreate} className="card w-full max-w-lg space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Add Inventory Batch</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Batch # (e.g. BP-2026-999)" value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Grade (e.g. TGSEB)" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none">
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none">
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none">
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <input required type="number" placeholder="Quantity (kg)" value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required type="date" value={form.procurementDate} onChange={(e) => setForm({ ...form, procurementDate: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none" />
              <input required type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-full border border-[var(--border)] px-4 py-2 text-xs">Cancel</button>
              <button type="submit" className="rounded-full bg-[#7c4d2b] px-5 py-2 text-xs font-medium text-white hover:bg-[#633c20]">Save Batch</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
