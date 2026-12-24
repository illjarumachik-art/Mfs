"use client";

import { useEffect, useState } from "react";
import { InnerHeader } from "@/components/InnerHeader";
import { formatMoney } from "@/lib/format";

type Analytics = {
  from: string;
  to: string;
  revenue: number;
  delivered: number;
  soldQty: number;
  avg: number;
  products: { name: string; qty: number; sum: number }[];
  inTransitCount: number;
  inTransitSum: number;
};

export default function AnalyticsPage() {
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2026-12-24");
  const [data, setData] = useState<Analytics | null>(null);

  async function load(nextFrom = from, nextTo = to) {
    const response = await fetch(`/api/analytics?from=${nextFrom}&to=${nextTo}`);
    setData(await response.json());
  }

  useEffect(() => {
    void load();
  }, []);

  function preset(kind: string) {
    const today = "2026-12-24";
    if (kind === "today") {
      setFrom(today);
      setTo(today);
      void load(today, today);
    } else if (kind === "7") {
      setFrom("2026-12-18");
      setTo(today);
      void load("2026-12-18", today);
    } else if (kind === "30") {
      setFrom("2026-11-25");
      setTo(today);
      void load("2026-11-25", today);
    } else if (kind === "month") {
      setFrom("2026-12-01");
      setTo(today);
      void load("2026-12-01", today);
    } else {
      setFrom("2026-11-01");
      setTo("2026-11-30");
      void load("2026-11-01", "2026-11-30");
    }
  }

  return (
    <div>
      <InnerHeader
        title="Аналитика продаж"
        subtitle="Считаем заказы со статусом «Вручён» по дате вручения"
        helpHref="/dashboard/help/analytics"
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {[
          ["today", "Сегодня"],
          ["7", "7 дней"],
          ["30", "30 дней"],
          ["month", "Этот месяц"],
          ["prev", "Прошлый месяц"],
        ].map(([id, label]) => (
          <button key={id} className="rounded-full bg-white px-3 py-1 text-sm shadow-sm" onClick={() => preset(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          С
          <input type="date" className="ml-2 rounded-lg border bg-white px-2 py-1" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="text-sm">
          По (включительно)
          <input type="date" className="ml-2 rounded-lg border bg-white px-2 py-1" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <button className="rounded-full bg-zinc-900 px-4 py-1.5 text-sm text-white" onClick={() => load()}>
          Показать
        </button>
      </div>
      {data ? (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            {[
              ["Выручка", formatMoney(data.revenue)],
              ["Вручено заказов", String(data.delivered)],
              ["Продано штук", String(data.soldQty)],
              ["Средний чек", formatMoney(data.avg)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border bg-white p-4">
                <div className="text-sm text-zinc-500">{label}</div>
                <div className="mt-2 text-2xl font-semibold">{value}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border bg-white p-4">
            <h2 className="font-medium">Что продано</h2>
            <p className="text-xs text-zinc-500">
              {data.from} — {data.to}
            </p>
            {data.products.length === 0 ? (
              <p className="mt-6 text-center text-sm text-zinc-500">За этот период нет врученных заказов.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {data.products.map((item) => (
                  <li key={item.name} className="flex justify-between">
                    <span>
                      {item.name} · {item.qty} шт.
                    </span>
                    <span>{formatMoney(item.sum)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-4 text-sm text-zinc-600">
            Ещё в пути: {data.inTransitCount} зак. на {formatMoney(data.inTransitSum)}
          </p>
        </>
      ) : null}
    </div>
  );
}
