import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingLeadForm } from "@/components/LandingLeadForm";
import { landingBySlug } from "@/lib/landings";

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const landing = landingBySlug(slug);
  if (!landing) notFound();

  return (
    <div className="min-h-screen bg-[#f3f5f8] px-4 py-10">
      <div className="mx-auto w-full max-w-lg">
        <Link href="/landing" className="text-sm text-zinc-500">
          ← Все лендинги
        </Link>
        <p className="mt-4 text-sm text-zinc-500">{landing.site}</p>
        <h1 className="mt-1 text-3xl font-semibold">{landing.title}</h1>
        <p className="mt-2 text-sm text-zinc-600">{landing.lead}</p>
        <p className="mt-3 text-lg font-medium">{landing.price.toFixed(2)} BYN</p>
        <div className="mt-6">
          <LandingLeadForm landing={landing.slug} product={landing.product} price={landing.price} />
        </div>
      </div>
    </div>
  );
}
