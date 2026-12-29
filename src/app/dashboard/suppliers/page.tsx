"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, Phone, Plus, Star, Users, X } from "lucide-react";

interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  region: string;
  rating: number;
  onTimeRatePct: number;
  _count: { batches: number; purchaseOrders: number };
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    code: "",
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    region: "",
  });

  async function load() {
    const res = await fetch("/api/suppliers");
    if (res.ok) {
      const data = await res.json();
      setSuppliers(data.suppliers);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({ code: "", name: "", contactPerson: "", email: "", phone: "", address: "", region: "" });
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Users className="h-6 w-6 text-[#7c4d2b]" />
            Supplier Management
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Manage spice estates, cooperatives, performance ratings, and contact details.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#7c4d2b] px-4 py-2 text-sm font-medium text-white hover:bg-[#633c20]"
        >
          <Plus className="h-4 w-4" />
          Add Supplier
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {suppliers.map((s) => (
          <div key={s.id} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                {s.code}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c4d2b]">
                <Star className="h-3.5 w-3.5 fill-current" />
                {s.rating.toFixed(1)}
              </span>
            </div>
            <h2 className="mt-3 text-base font-semibold">{s.name}</h2>
            <p className="text-xs text-[var(--text-muted)]">{s.contactPerson}</p>

            <div className="mt-4 space-y-1.5 text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-[#7c4d2b]" />{s.region}</div>
              <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{s.email}</div>
              <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{s.phone}</div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-3 text-center text-xs">
              <div>
                <div className="font-semibold text-[#2f6f4e] dark:text-[#4ea578]">{s.onTimeRatePct}%</div>
                <div className="text-[10px] text-[var(--text-muted)]">On-Time</div>
              </div>
              <div>
                <div className="font-semibold">{s._count.batches}</div>
                <div className="text-[10px] text-[var(--text-muted)]">Batches</div>
              </div>
              <div>
                <div className="font-semibold">{s._count.purchaseOrders}</div>
                <div className="text-[10px] text-[var(--text-muted)]">POs</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleAdd} className="card w-full max-w-lg space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Add Supplier</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Code (e.g. SUP-003)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
              <input required placeholder="Region (e.g. Kerala)" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
            </div>
            <input required placeholder="Full Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs outline-none focus:border-[#7c4d2b]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-full border border-[var(--border)] px-4 py-2 text-xs">Cancel</button>
              <button type="submit" className="rounded-full bg-[#7c4d2b] px-5 py-2 text-xs font-medium text-white hover:bg-[#633c20]">Save Supplier</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
