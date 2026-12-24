import Link from "next/link";

export default function InvoicePage() {
  return (
    <div className="rounded-2xl border bg-white p-6">
      <Link href="/dashboard/billing" className="text-sm text-zinc-500">← Подписка</Link>
      <h1 className="mt-3 text-2xl font-semibold">Счёт на оплату</h1>
      <p className="mt-2 text-sm text-zinc-600">Локальный предпросмотр счёта my CRM. PDF во внешнюю систему не отправляется.</p>
      <div className="mt-4 text-sm">
        <p>Плательщик: ИП Демо Магазин, УНП 000000000</p>
        <p>Сумма: 59.00 BYN, без НДС</p>
        <p>Назначение: доступ к локальной копии my CRM</p>
      </div>
    </div>
  );
}
