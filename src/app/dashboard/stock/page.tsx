"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { InnerHeader } from "@/components/InnerHeader";

type StockResponse = {
  items: { id: string; name: string; sku: string; qty: number; reserved: number; balance: number }[];
  fromOrders: { name: string; qty: number }[];
};

export default function StockPage() {
  const [data, setData] = useState<StockResponse | null>(null);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [qty, setQty] = useState(0);

  async function load() {
    const response = await fetch("/api/stock");
    setData(await response.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function add(event: FormEvent) {
    event.preventDefault();
    await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, sku, qty }),
    });
    setName("");
    setSku("");
    setQty(0);
    await load();
  }

  return (
    <div>
      <InnerHeader
        title="Склад"
        subtitle="Остаток = приход − списания − товар в заказах со статуса «Отправлен»"
        helpHref="/dashboard/help/stock"
      />
      <div className="mb-4 flex justify-end">
        <Link href="/dashboard/stock/transfer" className="rounded-full border bg-white px-3 py-1.5 text-sm">
          ТН на перемещение
        </Link>
      </div>
      <div className="rounded-2xl border bg-white p-4">
        <h2 className="font-medium">Остатки</h2>
        {!data || data.items.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            Товаров пока нет. Добавьте первый ниже — или создайте его из блока «Товары из заказов».
          </p>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left text-zinc-500">
                <th className="py-2">Название</th>
                <th>Артикул</th>
                <th>Приход</th>
                <th>В отправленных</th>
                <th>Остаток</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="py-2">{item.name}</td>
                  <td>{item.sku || "—"}</td>
                  <td>{item.qty}</td>
                  <td>{item.reserved}</td>
                  <td>{item.balance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {data && data.fromOrders.length > 0 ? (
        <div className="mt-4 rounded-2xl border bg-white p-4">
          <h2 className="font-medium">Товары из заказов</h2>
          <ul className="mt-2 text-sm">
            {data.fromOrders.map((item) => (
              <li key={item.name}>
                {item.name} · {item.qty} шт.
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <form onSubmit={add} className="mt-4 rounded-2xl border bg-white p-4">
        <h2 className="font-medium">Добавить товар</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <label className="text-sm">
            Название (как в заказах)
            <input className="mt-1 w-full rounded-xl border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Массажёр для шеи" />
          </label>
          <label className="text-sm">
            Артикул (необяз.)
            <input className="mt-1 w-full rounded-xl border px-3 py-2" value={sku} onChange={(e) => setSku(e.target.value)} />
          </label>
          <label className="text-sm">
            Сейчас на складе, шт
            <input type="number" className="mt-1 w-full rounded-xl border px-3 py-2" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
          </label>
        </div>
        <button className="mt-3 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white">Добавить</button>
      </form>
    </div>
  );
}
