import Link from "next/link";
import { notFound } from "next/navigation";
import { getHelpArticle, HELP_ARTICLES } from "@/lib/help";

export default async function HelpArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getHelpArticle(slug);
  if (!article) notFound();
  const groups = [...new Set(HELP_ARTICLES.map((item) => item.group))];
  return (
    <div className="grid gap-6 md:grid-cols-[280px_1fr]">
      <aside className="rounded-2xl border bg-white p-4">
        <Link href="/dashboard/help" className="text-sm text-zinc-500">← Все инструкции</Link>
        {groups.map((group) => (
          <div key={group} className="mt-4">
            <div className="text-xs uppercase text-zinc-400">{group}</div>
            {HELP_ARTICLES.filter((item) => item.group === group).map((item) => (
              <Link
                key={item.slug}
                href={`/dashboard/help/${item.slug}`}
                className={`mt-2 block rounded-xl px-2 py-1.5 ${item.slug === slug ? "bg-zinc-900 text-white" : "hover:bg-zinc-50"}`}
              >
                <div className="text-sm font-medium">{item.title}</div>
                <div className={`text-xs ${item.slug === slug ? "text-zinc-300" : "text-zinc-500"}`}>{item.subtitle}</div>
              </Link>
            ))}
          </div>
        ))}
      </aside>
      <article className="rounded-2xl border bg-white p-6">
        <h1 className="text-2xl font-semibold">{article.title}</h1>
        <p className="mt-1 text-sm text-zinc-500">{article.subtitle}</p>
        <div className="mt-4 space-y-3 text-sm leading-6">
          {article.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
