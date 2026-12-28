import Link from "next/link";
import { ArrowRight, Globe2, ShieldCheck, Ship, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default async function HomePage() {
  const featured = await prisma.product.findMany({
    where: { isPublished: true, isFeatured: true },
    take: 6,
    orderBy: { name: "asc" },
  });

  const stats = [
    { label: "Export Destinations", value: "28+" },
    { label: "Annual Volume", value: "4,200 MT" },
    { label: "Partner Estates", value: "140+" },
    { label: "On-Time Dispatch", value: "96.4%" },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <PublicHeader />

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-medium text-[var(--text-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[#7c4d2b]" />
              Direct-Origin Indian Spice Exports
            </div>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Global Spice Supply, Engineered with{" "}
              <span className="text-[#7c4d2b]">Precision</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              We source lab-verified whole spices, barks, and roots from certified farms across Kerala and Tamil Nadu — shipping full-container loads to Europe, North America, and the Middle East with real-time batch traceability.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#7c4d2b] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#633c20]"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-sm font-medium transition hover:border-[#7c4d2b] hover:text-[#7c4d2b]"
              >
                Request Export Quote
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card grid grid-cols-2 gap-4 p-6">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5"
                >
                  <div className="text-2xl font-semibold tracking-tight text-[var(--text)]">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                    {s.label}
                  </div>
                </div>
              ))}
              <div className="col-span-2 flex items-center justify-between rounded-2xl bg-[#111827] p-5 text-white dark:bg-[#7c4d2b]">
                <div>
                  <div className="text-xs font-medium opacity-80">Next Vessel Cut-off</div>
                  <div className="mt-1 text-sm font-semibold">Kochi → Hamburg • 40ft HC</div>
                </div>
                <Ship className="h-6 w-6 opacity-90" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Spices from Database */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Featured Export Spices
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Live catalog synced directly from our export management database.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-[#7c4d2b] hover:underline"
          >
            View all products →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => {
            const grades = JSON.parse(product.grades) as string[];
            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-[#7c4d2b]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
                    {product.category}
                  </span>
                  <span className="text-sm font-semibold text-[#7c4d2b]">
                    ${product.pricePerKgUsd.toFixed(2)}/kg
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold group-hover:text-[#7c4d2b]">
                  {product.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                  Origin: {product.origin}
                </p>
                <p className="mt-3 flex-1 text-sm text-[var(--text-muted)]">
                  {product.shortSummary}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {grades.slice(0, 3).map((g) => (
                    <span
                      key={g}
                      className="rounded-md border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Capabilities highlights */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Lab-Verified Quality",
              desc: "Every batch undergoes moisture, foreign matter, aflatoxin, and pesticide MRL screening before export allocation.",
            },
            {
              icon: Ship,
              title: "Container & Cold-Chain",
              desc: "20ft standard, 40ft high cube, and reefer container stuffing from Kochi and Tuticorin ports with real-time monitoring.",
            },
            {
              icon: Globe2,
              title: "Global Compliance",
              desc: "Complete export documentation including phytosanitary certificates, commercial invoices, packing lists, and COAs.",
            },
          ].map((item) => (
            <div key={item.title} className="card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7c4d2b]/10 text-[#7c4d2b]">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
