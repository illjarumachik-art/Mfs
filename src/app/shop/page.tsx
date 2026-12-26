"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

const PRODUCTS = [
  { name: "Крем для рук", price: 18.5 },
  { name: "Массажёр", price: 44.99 },
  { name: "Набор чая", price: 21 },
] as const;

export default function ShopPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [product, setProduct] = useState<(typeof PRODUCTS)[number]["name"]>(PRODUCTS[0].name);
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const selected = PRODUCTS.find((item) => item.name === product) ?? PRODUCTS[0];

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/shop-lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        product: selected.name,
        price: selected.price,
        quantity: 1,
        address,
        comment,
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok || !data.success) {
      setError(data.error || "Не удалось отправить заявку");
      return;
    }
    setDone(true);
  }

  return (
    <div className="min-h-screen bg-[#f3f5f8] px-4 py-10">
      <div className="mx-auto w-full max-w-lg">
        <p className="text-sm text-zinc-500">Демо-магазин</p>
        <h1 className="mt-1 text-3xl font-semibold">Заявка с сайта</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Оставьте контакты. Заявка уходит на сервер магазина и появляется в my CRM.
        </p>
        <p className="mt-2 text-sm">
          <Link href="/landing" className="text-blue-700">
            Отдельные лендинги товаров
          </Link>
        </p>

        {done ? (
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Заявка принята</h2>
            <p className="mt-2 text-sm text-zinc-600">
              Мы получили заказ. Он уже должен быть в кабинете магазина.
            </p>
            <button
              type="button"
              className="mt-5 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white"
              onClick={() => {
                setDone(false);
                setName("");
                setPhone("");
                setAddress("");
                setComment("");
              }}
            >
              Отправить ещё одну
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <label className="block text-sm font-medium">
              Имя
              <input
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 outline-none focus:border-zinc-400"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
              />
            </label>
            <label className="mt-4 block text-sm font-medium">
              Телефон
              <input
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 outline-none focus:border-zinc-400"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+375291234567"
                autoComplete="tel"
                required
              />
            </label>
            <label className="mt-4 block text-sm font-medium">
              Товар
              <select
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 outline-none focus:border-zinc-400"
                value={product}
                onChange={(event) => setProduct(event.target.value as (typeof PRODUCTS)[number]["name"])}
              >
                {PRODUCTS.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name} — {item.price.toFixed(2)} BYN
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm font-medium">
              Адрес
              <input
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 outline-none focus:border-zinc-400"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Минск, ул. Примерная 1"
              />
            </label>
            <label className="mt-4 block text-sm font-medium">
              Комментарий
              <textarea
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 outline-none focus:border-zinc-400"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows={3}
              />
            </label>
            {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-full bg-zinc-900 py-2.5 text-sm font-medium text-white"
            >
              {loading ? "Отправляем…" : "Отправить заявку"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
