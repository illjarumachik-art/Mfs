"use client";

import Link from "next/link";
import { useState } from "react";

export function FooterBar() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [shot, setShot] = useState(true);
  const [done, setDone] = useState("");

  async function send() {
    const response = await fetch("/api/problem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, shot }),
    });
    const data = await response.json();
    setDone(data.message);
  }

  return (
    <>
      <footer className="mt-10 flex items-center justify-between px-6 pb-6 text-xs text-zinc-500">
        <div>
          Документы:{" "}
          <Link href="/legal/offer" className="hover:underline">
            Оферта
          </Link>
          {", "}
          <Link href="/legal/privacy" className="hover:underline">
            Персональные данные
          </Link>
          {", "}
          <Link href="/legal/delivery-api" className="hover:underline">
            API доставки
          </Link>
          {", "}
          <Link href="/legal/payment-terms" className="hover:underline">
            Оплата и возврат
          </Link>
        </div>
      </footer>
      <button
        onClick={() => {
          setOpen(true);
          setDone("");
        }}
        className="fixed bottom-4 right-4 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm shadow"
      >
        Проблема?
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-semibold">Сообщить о проблеме</h2>
            <p className="mt-1 text-sm text-zinc-500">
              В локальной копии описание сохраняется здесь. Telegram поддержки не вызывается.
            </p>
            <textarea
              className="mt-4 h-28 w-full rounded-xl border border-zinc-200 p-3 text-sm"
              placeholder="Что случилось? Что ожидали увидеть?"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={shot} onChange={(event) => setShot(event.target.checked)} />
              Приложить скриншот страницы
            </label>
            {done ? <p className="mt-3 text-sm text-emerald-700">{done}</p> : null}
            <div className="mt-4 flex justify-end gap-2">
              <button className="rounded-full px-4 py-2 text-sm" onClick={() => setOpen(false)}>
                Отмена
              </button>
              <button className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white" onClick={send}>
                Отправить
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
