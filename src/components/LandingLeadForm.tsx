"use client";

import { FormEvent, useState } from "react";

export function LandingLeadForm({
  landing,
  product,
  price,
}: {
  landing: string;
  product: string;
  price: number;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/shop-lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        landing,
        name,
        phone,
        product,
        price,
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

  if (done) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Заявка принята</h2>
        <p className="mt-2 text-sm text-zinc-600">Заказ уже должен быть в кабинете магазина.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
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
  );
}
