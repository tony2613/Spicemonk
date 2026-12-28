import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, MapPin, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) notFound();

  const grades = JSON.parse(product.grades) as string[];
  const packaging = JSON.parse(product.packagingOptions) as string[];
  const specs = JSON.parse(product.specifications) as Record<string, string>;
  const certs = JSON.parse(product.certifications) as string[];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[#7c4d2b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>

        <div className="card mt-6 p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-full bg-[#7c4d2b]/10 px-3 py-1 text-xs font-semibold text-[#7c4d2b]">
                {product.category}
              </span>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                <MapPin className="h-4 w-4 text-[#7c4d2b]" />
                {product.origin}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3 text-right">
              <div className="text-xs text-[var(--text-muted)]">Indicative FOB</div>
              <div className="text-2xl font-semibold text-[#7c4d2b]">
                ${product.pricePerKgUsd.toFixed(2)}/kg
              </div>
            </div>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {product.description}
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <h2 className="text-sm font-semibold">Technical Specifications</h2>
              <dl className="mt-3 space-y-2 text-sm">
                {Object.entries(specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-[var(--border)] pb-1.5 last:border-0">
                    <dt className="text-[var(--text-muted)]">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5">
                <h2 className="text-sm font-semibold">Available Grades</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {grades.map((g) => (
                    <span key={g} className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs font-medium border border-[var(--border)]">
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                  <Package className="h-4 w-4 text-[#7c4d2b]" />
                  Packaging Options
                </h2>
                <ul className="mt-2 space-y-1 text-sm text-[var(--text-muted)]">
                  {packaging.map((p) => (
                    <li key={p}>• {p}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
            <div className="flex flex-wrap gap-3">
              {certs.map((c) => (
                <span key={c} className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                  <CheckCircle2 className="h-4 w-4 text-[#7c4d2b]" />
                  {c}
                </span>
              ))}
            </div>
            <Link
              href={`/contact?product=${encodeURIComponent(product.name)}`}
              className="rounded-full bg-[#7c4d2b] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#633c20]"
            >
              Enquire About {product.name}
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
