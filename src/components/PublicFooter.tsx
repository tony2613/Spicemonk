import Link from "next/link";
import { Package } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7c4d2b] text-white">
              <Package className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight">
              Spice<span className="text-[#7c4d2b]">Monk</span>
            </span>
          </div>
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            Single-origin Indian spices sourced directly from certified estates and exported worldwide with full batch traceability.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Company
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
            <li><Link href="/about" className="hover:text-[#7c4d2b]">About Us</Link></li>
            <li><Link href="/capabilities" className="hover:text-[#7c4d2b]">Export Capabilities</Link></li>
            <li><Link href="/contact" className="hover:text-[#7c4d2b]">Contact & Enquiries</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Spices
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
            <li><Link href="/products/black-pepper" className="hover:text-[#7c4d2b]">Black Pepper</Link></li>
            <li><Link href="/products/cardamom" className="hover:text-[#7c4d2b]">Cardamom</Link></li>
            <li><Link href="/products/turmeric" className="hover:text-[#7c4d2b]">Turmeric</Link></li>
            <li><Link href="/products" className="hover:text-[#7c4d2b]">View All Spices</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Export Desk
          </h4>
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            Willingdon Island, Kochi 682003, Kerala, India
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">exports@spicemonk.io</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">+91 484 555 0194</p>
        </div>
      </div>
      <div className="border-t border-[var(--border)] py-5 text-center text-xs text-[var(--text-muted)]">
        © {new Date().getFullYear()} SpiceMonk Exports. All rights reserved.
      </div>
    </footer>
  );
}
