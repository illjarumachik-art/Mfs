"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Billing = {
  shop: { ownerName: string; status: string; plan: string; paidUntil: string };
  settings: { senderName: string; senderUnp: string };
  payments: { id: string; kind: string; number: string; date: string; period: string; amount: number; status: string }[];
};

export default function BillingPage() {
  const [data, setData] = useState<Billing | null>(null);
  const [plan, setPlan] = useState("month_1");
  const [notice, setNotice] = useState("");

  async function load() {
    setData(await fetch("/api/billing").then((r) => r.json()));
  }

  useEffect(() => {
    void load();
  }, []);

  if (!data) return <div>Загрузка…</div>;
  const amount = plan === "month_6" ? 249 : plan === "month_3" ? 149 : 59;

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <Link href="/dashboard" className="text-sm text-zinc-500">← К заказам</Link>
          <h1 className="mt-2 text-2xl font-semibold">Подписка</h1>
          <p className="text-sm text-zinc-500">Оплата, счёт, акты</p>
        </div>
        <button className="rounded-full border bg-white px-3 py-1.5 text-sm" onClick={load}>Обновить</button>
      </div>
      <div className="rounded-2xl border bg-white p-5">
        <div className="font-medium">{data.settings.senderName}</div>
        <div className="text-sm text-zinc-500">УНП {data.settings.senderUnp} · Активен</div>
        <div className="mt-4 grid gap-3 md:grid-cols-3 text-sm">
          <div>Тариф<br /><b>{data.shop.plan}</b><div>59.00 BYN</div></div>
          <div>Оплачено до<br /><b>{data.shop.paidUntil.split("-").reverse().join(".")}</b></div>
          <div>Доступ<br /><b>Оплачен</b></div>
        </div>
      </div>
      <div className="mt-4 rounded-2xl border bg-white p-5">
        <h2 className="font-medium">Оплата</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {[
            ["month_1", "1 месяц", "59.00 BYN"],
            ["month_3", "3 месяца", "149.00 BYN"],
            ["month_6", "6 месяцев", "249.00 BYN"],
          ].map(([id, label, price]) => (
            <button key={id} onClick={() => setPlan(id)} className={`rounded-2xl border p-4 text-left ${plan === id ? "border-zinc-900" : ""}`}>
              <div>{label}</div>
              <div className="font-semibold">{price}</div>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm">К оплате: {amount.toFixed(2)} BYN. Без НДС</p>
        <div className="mt-3 flex gap-2">
          <button className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white" onClick={() => setNotice("Оплата картой / ЕРИП в локальной копии не проводится.")}>
            Карта / ЕРИП
          </button>
          <Link href={`/dashboard/billing/invoice?plan=${plan}`} className="rounded-full border px-4 py-2 text-sm">
            Сформировать счёт на оплату (PDF)
          </Link>
        </div>
        {notice ? <p className="mt-2 text-sm text-zinc-600">{notice}</p> : null}
        <p className="mt-4 text-sm text-zinc-500">Локальная копия не списывает деньги и не формирует боевые счета.</p>
      </div>
      <div className="mt-4 rounded-2xl border bg-white p-5">
        <h2 className="font-medium">Платежи и акты</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {data.payments.map((payment) => (
            <li key={payment.id} className="flex flex-wrap justify-between gap-2 border-t py-2">
              <span>{payment.number} · {payment.date} · {payment.period} · {payment.amount.toFixed(2)} BYN · {payment.status}</span>
              {payment.kind === "invoice" ? (
                <Link href={`/dashboard/billing/invoice?paymentId=${payment.id}`}>Счёт</Link>
              ) : (
                <Link href="/dashboard/billing/act/1">Предпросмотр</Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
