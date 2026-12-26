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
  months: { month: string; revenue: number; delivered: number }[];
  inTransitCount: number;
  inTransitSum: number;
};

function isoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function quarterRange(today: Date) {
  const quarterStartMonth = Math.floor(today.getMonth() / 3) * 3;
  const from = new Date(today.getFullYear(), quarterStartMonth, 1);
  return { from: isoDate(from), to: isoDate(today) };
}

export default function AnalyticsPage() {
  const today = isoDate(new Date());
  const [from, setFrom] = useState(today.slice(0, 8) + "01");
  const [to, setTo] = useState(today);
  const [data, setData] = useState<Analytics | null>(null);
  const [notice, setNotice] = useState("");

  async function load(nextFrom = from, nextTo = to) {
    const response = await fetch(`/api/analytics?from=${nextFrom}&to=${nextTo}`);
    setData(await response.json());
  }

  useEffect(() => {
    void load();
    // Initial range is the current month.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function preset(kind: string) {
    const now = new Date();
    const end = isoDate(now);
    if (kind === "today") {
      setFrom(end);
      setTo(end);
      void load(end, end);
    } else if (kind === "7") {
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      setFrom(isoDate(start));
      setTo(end);
      void load(isoDate(start), end);
    } else if (kind === "30") {
      const start = new Date(now);
      start.setDate(now.getDate() - 29);
      setFrom(isoDate(start));
      setTo(end);
      void load(isoDate(start), end);
    } else if (kind === "month") {
      const start = isoDate(new Date(now.getFullYear(), now.getMonth(), 1));
      setFrom(start);
      setTo(end);
      void load(start, end);
    } else if (kind === "quarter") {
      const range = quarterRange(now);
      setFrom(range.from);
      setTo(range.to);
      void load(range.from, range.to);
    } else {
      const start = isoDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
      const finish = isoDate(new Date(now.getFullYear(), now.getMonth(), 0));
      setFrom(start);
      setTo(finish);
      void load(start, finish);
    }
  }

  async function loadQuarterDemo() {
    const response = await fetch("/api/analytics/quarter-demo", { method: "POST" });
    const payload = await response.json();
    setNotice(payload.added ? `Добавлено учебных продаж: ${payload.added}` : "Учебный квартал уже загружен");
    preset("quarter");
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
          ["quarter", "Этот квартал"],
          ["prev", "Прошлый месяц"],
        ].map(([id, label]) => (
          <button key={id} className="rounded-full bg-white px-3 py-1 text-sm shadow-sm" onClick={() => preset(id)}>
            {label}
          </button>
        ))}
        <button className="rounded-full bg-zinc-900 px-3 py-1 text-sm text-white" onClick={() => void loadQuarterDemo()}>
          Загрузить учебный квартал
        </button>
      </div>
      {notice ? <p className="mb-3 text-sm text-emerald-700">{notice}</p> : null}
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
          {data.months?.length ? (
            <div className="mt-4 rounded-2xl border bg-white p-4">
              <h2 className="font-medium">По месяцам</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {data.months.map((item) => (
                  <li key={item.month} className="flex justify-between">
                    <span>
                      {item.month} · {item.delivered} зак.
                    </span>
                    <span>{formatMoney(item.revenue)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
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
