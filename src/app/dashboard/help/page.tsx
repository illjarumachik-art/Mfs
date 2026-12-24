import Link from "next/link";
import { HELP_ARTICLES } from "@/lib/help";

export default function HelpPage() {
  const groups = [...new Set(HELP_ARTICLES.map((article) => article.group))];
  return (
    <div className="grid gap-6 md:grid-cols-[280px_1fr]">
      <aside className="rounded-2xl border bg-white p-4">
        <Link href="/dashboard" className="text-sm text-zinc-500">← К заказам</Link>
        <h1 className="mt-3 text-xl font-semibold">Инструкции</h1>
        {groups.map((group) => (
          <div key={group} className="mt-4">
            <div className="text-xs uppercase text-zinc-400">{group}</div>
            {HELP_ARTICLES.filter((article) => article.group === group).map((article) => (
              <Link key={article.slug} href={`/dashboard/help/${article.slug}`} className="mt-2 block rounded-xl px-2 py-1.5 hover:bg-zinc-50">
                <div className="text-sm font-medium">{article.title}</div>
                <div className="text-xs text-zinc-500">{article.subtitle}</div>
              </Link>
            ))}
          </div>
        ))}
      </aside>
      <section className="rounded-2xl border bg-white p-6">
        <h2 className="text-2xl font-semibold">Справка my CRM</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Локальная копия кабинета. Выберите раздел слева. Почтовые службы, SMS и печать здесь работают как заглушки.
        </p>
      </section>
    </div>
  );
}
