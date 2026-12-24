import Link from "next/link";
import { notFound } from "next/navigation";
import { APP_NAME } from "@/lib/constants";

const PAGES: Record<string, { title: string; body: string }> = {
  offer: {
    title: "Оферта",
    body: "Локальная копия кабинета my CRM. Этот текст нужен только для экрана документов и не является офертой внешнего сервиса.",
  },
  privacy: {
    title: "Персональные данные",
    body: "В локальной копии хранятся только учебные данные магазина. Реальные клиентские телефоны исходного кабинета сюда не копировались.",
  },
  "delivery-api": {
    title: "API доставки",
    body: "Белпочта и Европочта в my CRM работают как локальные заглушки. Реальные почтовые API не вызываются.",
  },
  "payment-terms": {
    title: "Оплата и возврат",
    body: "Оплата в локальной копии не проводится. Кнопки счёта открывают учебный предпросмотр.",
  },
};

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/dashboard" className="text-sm text-zinc-500">← {APP_NAME}</Link>
      <h1 className="mt-4 text-2xl font-semibold">{page.title}</h1>
      <p className="mt-3 text-sm leading-6 text-zinc-700">{page.body}</p>
    </div>
  );
}
