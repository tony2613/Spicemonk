"use client";

import { useEffect, useState } from "react";
import { Plus, ShoppingCart, X } from "lucide-react";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

interface PO {
  id: string;
  poNumber: string;
  quantityKg: number;
  receivedKg: number;
  unitCostUsd: number;
  totalCostUsd: number;
  status: string;
  expectedDate: string;
  supplier: { name: string };
  product: { name: string };
}

interface Option {
  id: string;
  name: string;
  pricePerKgUsd?: number;
}

export default function ProcurementPage() {
  const [pos, setPos] = useState<PO[]>([]);
  const [suppliers, setSuppliers] = useState<Option[]>([]);
  const [products, setProducts] = useState<Option[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    poNumber: "",
    supplierId: "",
    productId: "",
    quantityKg: "",
    unitCostUsd: "",
    expectedDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  });

  async function load() {
    const res = await fetch("/api/procurement");
    if (res.ok) {
      const data = await res.json();
      setPos(data.purchaseOrders);
      setSuppliers(data.suppliers);
      setProducts(data.products);
      if (!form.supplierId && data.suppliers[0]) {
        setForm((f) => ({
          ...f,
          supplierId: data.suppliers[0]?.id || "",
          productId: data.products[0]?.id || "",
        }));
      }
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm((f) => ({ ...f, poNumber: "", quantityKg: "", unitCostUsd: "" }));
      load();
    }
  }

  const totalSpend = pos.reduce((s, p) => s + p.totalCostUsd, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <ShoppingCart className="h-6 w-6 text-[#7c4d2b]" />
            Procurement & Purchase Orders
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Track supplier purchase orders, costs, and expected deliveries.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#633c20]"
        >
          <Plus className="h-4 w-4" />
          New Purchase Order
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-4">
          <div className="text-xs text-[var(--text-muted)]">Total Purchase Orders</div>
          <div className="mt-1 text-2xl font-semibold">{pos.length}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-[var(--text-muted)]">Total Procurement Value</div>
          <div className="mt-1 text-2xl font-semibold text-[#7c4d2b]">{formatCurrency(totalSpend)}</div>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">PO #</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Qty (kg)</th>
              <th className="px-4 py-3">Total Cost</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Expected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {pos.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-muted)]">No purchase orders yet. Click &ldquo;New Purchase Order&rdquo; to create one.</td></tr>
            ) : (
              pos.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold">{p.poNumber}</td>
                  <td className="px-4 py-3">{p.supplier.name}</td>
                  <td className="px-4 py-3">{p.product.name}</td>
                  <td className="px-4 py-3">{formatNumber(p.quantityKg)}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(p.totalCostUsd)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#2f6f4e]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#2f6f4e] dark:text-[#4ea578]">
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{formatDate(p.expectedDate)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleCreate} className="card w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Create Purchase Order</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              <input required placeholder="PO Number (e.g. PO-2026-101)" value={form.poNumber} onChange={(e) => setForm({ ...form, poNumber: e.target.value })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <select value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none">
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none">
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" placeholder="Quantity (kg)" value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
                <input required type="number" step="0.01" placeholder="Unit Cost ($/kg)" value={form.unitCostUsd} onChange={(e) => setForm({ ...form, unitCostUsd: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              </div>
              <input required type="date" value={form.expectedDate} onChange={(e) => setForm({ ...form, expectedDate: e.target.value })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-full border border-[var(--border)] px-4 py-2 text-xs">Cancel</button>
              <button type="submit" className="rounded-full bg-[#7c4d2b] px-5 py-2 text-xs font-medium text-white hover:bg-[#633c20]">Create PO</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
