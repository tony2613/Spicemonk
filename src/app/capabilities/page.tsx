import { Box, FileCheck, Globe, ShieldCheck, Ship, Thermometer } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

const capabilities = [
  { icon: ShieldCheck, title: "Quality Assurance", desc: "Dedicated QC inspection workflow for moisture, foreign matter, aflatoxin, pesticide MRL, and microbiology before container allocation." },
  { icon: Box, title: "Custom Packaging", desc: "Jute sacks, multi-wall kraft bags, PP woven bags, vacuum foil pouches, and 1000 kg FIBC jumbo totes for bulk buyers." },
  { icon: Thermometer, title: "Climate-Controlled Storage", desc: "Warehouses in Kochi and Erode monitored for temperature and humidity to preserve volatile oil content." },
  { icon: Ship, title: "Ocean Freight & Containers", desc: "20ft Standard, 40ft High Cube, and 40ft Reefer shipments via Maersk, Hapag-Lloyd, MSC, and CMA CGM." },
  { icon: FileCheck, title: "Export Documentation", desc: "Commercial invoices, packing lists, proforma invoices, shipping instructions, and verified COAs." },
  { icon: Globe, title: "International Distribution", desc: "Direct port coverage to Hamburg, Rotterdam, Newark, Jebel Ali, Felixstowe, and Singapore." },
];

export default function CapabilitiesPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <PublicHeader />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7c4d2b]">
            Operations
          </span>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Export Capabilities
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            End-to-end processing, compliance, and container logistics designed for global spice importers.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((c) => (
            <div key={c.title} className="card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7c4d2b]/10 text-[#7c4d2b]">
                <c.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">{c.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">{c.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
