import { Mail, MapPin, Phone } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { EnquiryForm } from "@/components/EnquiryForm";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product } = await searchParams;
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7c4d2b]">
              Contact & Enquiries
            </span>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Start an Export Order
            </h1>
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              Submit your volume and specification requirements. Every enquiry is saved directly to our backend database and creates a notification for the export operations team.
            </p>
            <div className="mt-8 space-y-4 text-sm text-[var(--text-muted)]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#7c4d2b]" />
                <span>Willingdon Island, Kochi 682003, Kerala, India</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#7c4d2b]" />
                <span>exports@SpiceMonk.io</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#7c4d2b]" />
                <span>+91 484 555 0194</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-8">
            <EnquiryForm defaultProduct={product || ""} />
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
