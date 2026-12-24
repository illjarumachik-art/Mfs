import Link from "next/link";

export function InnerHeader({
  title,
  subtitle,
  backHref = "/dashboard",
  backLabel = "К заказам",
  helpHref,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  helpHref?: string;
}) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <Link href={backHref} className="text-sm text-zinc-500 hover:text-zinc-800">
          ← {backLabel}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-zinc-500">{subtitle}</p> : null}
      </div>
      <div className="flex gap-2 text-sm">
        <Link href="/dashboard/analytics" className="rounded-full border border-zinc-200 bg-white px-3 py-1.5">
          Аналитика
        </Link>
        <Link href="/dashboard/stock" className="rounded-full bg-zinc-900 px-3 py-1.5 text-white">
          Склад
        </Link>
        {helpHref ? (
          <Link href={helpHref} className="rounded-full border border-zinc-200 bg-white px-3 py-1.5">
            Инструкция по этому разделу
          </Link>
        ) : null}
      </div>
    </div>
  );
}
