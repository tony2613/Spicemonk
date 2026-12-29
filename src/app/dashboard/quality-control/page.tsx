"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, Plus, X } from "lucide-react";
import { formatDate } from "@/lib/format";

interface Inspection {
  id: string;
  moisturePct: number;
  foreignMatterPct: number;
  colorAppearance: string;
  aflatoxinResult: string;
  pesticideResult: string;
  microbialResult: string;
  status: string;
  inspectedAt: string;
  batch: { batchNumber: string; product: { name: string } };
  inspector: { name: string } | null;
}

interface BatchOption {
  id: string;
  batchNumber: string;
  product: { name: string };
}

const qcBadge: Record<string, string> = {
  APPROVED: "bg-[#2f6f4e]/10 text-[#2f6f4e] dark:text-[#4ea578]",
  PENDING: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  REJECTED: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export default function QualityControlPage() {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [batches, setBatches] = useState<BatchOption[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    batchId: "",
    moisturePct: "10.0",
    foreignMatterPct: "0.2",
    colorAppearance: "Uniform export grade",
    aflatoxinResult: "Below 5 ppb (Pass)",
    pesticideResult: "Compliant EU MRL",
    microbialResult: "Negative Salmonella",
    status: "APPROVED",
    notes: "",
  });

  async function load() {
    const res = await fetch("/api/quality-control");
    if (res.ok) {
      const data = await res.json();
      setInspections(data.inspections);
      setBatches(data.batches);
      if (!form.batchId && data.batches[0]) {
        setForm((f) => ({ ...f, batchId: data.batches[0].id }));
      }
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/quality-control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <ClipboardCheck className="h-6 w-6 text-[#7c4d2b]" />
            Quality Control Inspections
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Lab verification records. Rejected batches are automatically quarantined from export allocation.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#633c20]"
        >
          <Plus className="h-4 w-4" />
          New Inspection
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">Batch #</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Moisture</th>
              <th className="px-4 py-3">Foreign Matter</th>
              <th className="px-4 py-3">Aflatoxin</th>
              <th className="px-4 py-3">Inspector</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {inspections.map((q) => (
              <tr key={q.id}>
                <td className="px-4 py-3 font-semibold">{q.batch.batchNumber}</td>
                <td className="px-4 py-3">{q.batch.product.name}</td>
                <td className="px-4 py-3">{q.moisturePct}%</td>
                <td className="px-4 py-3">{q.foreignMatterPct}%</td>
                <td className="px-4 py-3 text-[var(--text-muted)]">{q.aflatoxinResult}</td>
                <td className="px-4 py-3 text-[var(--text-muted)]">{q.inspector?.name || "System"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${qcBadge[q.status] || ""}`}>
                    {q.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-[var(--text-muted)]">{formatDate(q.inspectedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSubmit} className="card w-full max-w-lg space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Record Quality Inspection</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <select value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className="sm:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none">
                {batches.map((b) => <option key={b.id} value={b.id}>{b.batchNumber} — {b.product.name}</option>)}
              </select>
              <input required type="number" step="0.1" placeholder="Moisture %" value={form.moisturePct} onChange={(e) => setForm({ ...form, moisturePct: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required type="number" step="0.01" placeholder="Foreign Matter %" value={form.foreignMatterPct} onChange={(e) => setForm({ ...form, foreignMatterPct: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Aflatoxin Result" value={form.aflatoxinResult} onChange={(e) => setForm({ ...form, aflatoxinResult: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Pesticide Result" value={form.pesticideResult} onChange={(e) => setForm({ ...form, pesticideResult: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Microbial Result" value={form.microbialResult} onChange={(e) => setForm({ ...form, microbialResult: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none">
                <option value="APPROVED">Approved</option>
                <option value="PENDING">Pending</option>
                <option value="REJECTED">Rejected (Quarantine)</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-full border border-[var(--border)] px-4 py-2 text-xs">Cancel</button>
              <button type="submit" className="rounded-full bg-[#7c4d2b] px-5 py-2 text-xs font-medium text-white hover:bg-[#633c20]">Save Inspection</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
