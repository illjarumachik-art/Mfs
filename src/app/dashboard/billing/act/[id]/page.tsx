import Link from "next/link";

export default function ActPage() {
  return (
    <div className="rounded-2xl border bg-white p-6">
      <Link href="/dashboard/billing" className="text-sm text-zinc-500">← Подписка</Link>
      <h1 className="mt-3 text-2xl font-semibold">Акт</h1>
      <p className="mt-2 text-sm text-zinc-600">Локальный предпросмотр акта. Документ никуда не отправляется.</p>
    </div>
  );
}
