import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
  });

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <PublicHeader />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7c4d2b]">
            Export Catalog
          </span>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Our Spice Varieties
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Every spice below is loaded directly from our database and available for full-container or consolidated export orders.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const grades = JSON.parse(product.grades) as string[];
            const certs = JSON.parse(product.certifications) as string[];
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
                <h2 className="mt-4 text-xl font-semibold group-hover:text-[#7c4d2b]">
                  {product.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                  Origin: {product.origin}
                </p>
                <p className="mt-3 flex-1 text-sm text-[var(--text-muted)]">
                  {product.shortSummary}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {grades.slice(0, 4).map((g) => (
                    <span
                      key={g}
                      className="rounded-md border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
                    >
                      {g}
                    </span>
                  ))}
                </div>
                <div className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
                  Certs: {certs.join(" • ")}
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
