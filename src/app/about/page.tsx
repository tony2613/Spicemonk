import Link from "next/link";
import { Award, CheckCircle2, Globe2, Sprout } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#7c4d2b]">
          About SpiceMonk
        </span>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">
          Rooted in Origin, Built for Global Trade
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-muted)]">
          SpiceMonk connects certified smallholder estates across Kerala and Tamil Nadu directly with international food manufacturers, retail packers, and specialty importers across 28+ countries. By combining heritage sourcing with modern digital traceability, we deliver consistent quality on every container.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="card p-6">
            <Sprout className="h-6 w-6 text-[#7c4d2b]" />
            <h2 className="mt-4 text-lg font-semibold">Our Mission</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Eliminate opacity in the global spice supply chain with lab-verified batches, transparent pricing, and reliable container logistics.
            </p>
          </div>
          <div className="card p-6">
            <Globe2 className="h-6 w-6 text-[#7c4d2b]" />
            <h2 className="mt-4 text-lg font-semibold">Our Vision</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Become the most trusted technology-enabled export partner for single-origin spices, powered by predictive inventory and AI-assisted logistics.
            </p>
          </div>
        </div>

        <div className="card mt-8 p-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Award className="h-5 w-5 text-[#7c4d2b]" />
            Quality Commitment & Export Standards
          </h2>
          <ul className="mt-4 grid gap-3 text-sm text-[var(--text-muted)] sm:grid-cols-2">
            {[
              "FSSAI & Spices Board India registered exporter",
              "ISO 22000 food safety management processes",
              "Batch-level aflatoxin & pesticide MRL testing",
              "Steam sterilization & custom mesh grinding on request",
              "Vacuum, jute, PP, and FIBC bulk packaging",
              "Full export documentation & phytosanitary compliance",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7c4d2b]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Link
              href="/contact"
              className="inline-flex rounded-full bg-[#7c4d2b] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#633c20]"
            >
              Partner With Us
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
