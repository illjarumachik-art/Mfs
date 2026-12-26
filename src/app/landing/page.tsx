import Link from "next/link";
import { LANDINGS } from "@/lib/landings";

export default function LandingsPage() {
  return (
    <div className="min-h-screen bg-[#f3f5f8] px-4 py-10">
      <div className="mx-auto w-full max-w-3xl">
        <p className="text-sm text-zinc-500">Демо-магазин</p>
        <h1 className="mt-1 text-3xl font-semibold">Лендинги</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Каждый лендинг отправляет заявку через сервер магазина. Ключ CRM на страницу не попадает.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {LANDINGS.map((landing) => (
            <Link
              key={landing.slug}
              href={`/landing/${landing.slug}`}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <h2 className="text-lg font-semibold">{landing.title}</h2>
              <p className="mt-2 text-sm text-zinc-600">{landing.lead}</p>
              <p className="mt-4 text-sm font-medium">{landing.price.toFixed(2)} BYN</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
