"use client";

import { useEffect, useState } from "react";
import { InnerHeader } from "@/components/InnerHeader";
import type { Waybill, WaybillItem } from "@/lib/types";

const emptyItem = (): WaybillItem => ({ name: "", unit: "шт", qty: 1, price: 0, note: "" });

export default function TransferPage() {
  const [shipper, setShipper] = useState("ИП Демо Магазин");
  const [shipperAddress, setShipperAddress] = useState("г. Минск, ул. Демонстрационная 1");
  const [shipperUnp, setShipperUnp] = useState("000000000");
  const [consignee, setConsignee] = useState("ИП Демо Магазин");
  const [consigneeAddress, setConsigneeAddress] = useState("");
  const [consigneeUnp, setConsigneeUnp] = useState("000000000");
  const [date, setDate] = useState("2026-12-24");
  const [basis, setBasis] = useState("Внутреннее перемещение");
  const [vat, setVat] = useState("Без НДС");
  const [seriesNumber, setSeriesNumber] = useState("");
  const [items, setItems] = useState<WaybillItem[]>([emptyItem()]);
  const [history, setHistory] = useState<Waybill[]>([]);
  const [notice, setNotice] = useState("");
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);

  async function load() {
    const stock = await fetch("/api/stock").then((r) => r.json());
    setHistory(stock.waybills || []);
    const settings = await fetch("/api/settings").then((r) => r.json());
    if (settings.settings) {
      setShipper(settings.settings.senderName);
      setShipperAddress(settings.settings.senderAddress);
      setShipperUnp(settings.settings.senderUnp);
      setConsignee(settings.settings.senderName);
      setConsigneeUnp(settings.settings.senderUnp);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function printWaybill() {
    const response = await fetch("/api/waybills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seriesNumber,
        date,
        shipper,
        shipperAddress,
        shipperUnp,
        consignee,
        consigneeAddress,
        consigneeUnp,
        basis,
        vat,
        items,
      }),
    });
    const data = await response.json();
    setNotice(data.message);
    window.print();
    await load();
  }

  return (
    <div>
      <InnerHeader title="ТН на перемещение" subtitle="Печать на типографском бланке ТН-2" helpHref="/dashboard/help/waybill" />
      {notice ? <p className="mb-3 text-sm text-emerald-700">{notice}</p> : null}
      <div className="rounded-2xl border bg-white p-4">
        <h2 className="font-medium">Откуда и куда</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <label className="text-sm">Грузоотправитель<input className="mt-1 w-full rounded-xl border px-3 py-2" value={shipper} onChange={(e) => setShipper(e.target.value)} /></label>
          <label className="text-sm">Адрес отправки<input className="mt-1 w-full rounded-xl border px-3 py-2" value={shipperAddress} onChange={(e) => setShipperAddress(e.target.value)} /></label>
          <label className="text-sm">УНП<input className="mt-1 w-full rounded-xl border px-3 py-2" value={shipperUnp} onChange={(e) => setShipperUnp(e.target.value)} /></label>
          <label className="text-sm">Грузополучатель<input className="mt-1 w-full rounded-xl border px-3 py-2" value={consignee} onChange={(e) => setConsignee(e.target.value)} /></label>
          <label className="text-sm">Адрес получения<input className="mt-1 w-full rounded-xl border px-3 py-2" value={consigneeAddress} onChange={(e) => setConsigneeAddress(e.target.value)} /></label>
          <label className="text-sm">УНП<input className="mt-1 w-full rounded-xl border px-3 py-2" value={consigneeUnp} onChange={(e) => setConsigneeUnp(e.target.value)} /></label>
          <label className="text-sm">Дата<input type="date" className="mt-1 w-full rounded-xl border px-3 py-2" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm">Основание отпуска<input className="mt-1 w-full rounded-xl border px-3 py-2" value={basis} onChange={(e) => setBasis(e.target.value)} /></label>
          <label className="text-sm">НДС
            <select className="mt-1 w-full rounded-xl border px-3 py-2" value={vat} onChange={(e) => setVat(e.target.value)}>
              <option>Без НДС</option>
              <option>20%</option>
            </select>
          </label>
          <label className="text-sm">Серия и номер бланка<input className="mt-1 w-full rounded-xl border px-3 py-2" value={seriesNumber} onChange={(e) => setSeriesNumber(e.target.value)} /></label>
        </div>
        <h2 className="mt-5 font-medium">Товары</h2>
        {items.map((item, index) => (
          <div key={index} className="mt-2 grid gap-2 md:grid-cols-5">
            <input className="rounded-xl border px-3 py-2" placeholder="Наименование" value={item.name} onChange={(e) => setItems(items.map((row, i) => i === index ? { ...row, name: e.target.value } : row))} />
            <input className="rounded-xl border px-3 py-2" value={item.unit} onChange={(e) => setItems(items.map((row, i) => i === index ? { ...row, unit: e.target.value } : row))} />
            <input type="number" className="rounded-xl border px-3 py-2" value={item.qty} onChange={(e) => setItems(items.map((row, i) => i === index ? { ...row, qty: Number(e.target.value) } : row))} />
            <input type="number" className="rounded-xl border px-3 py-2" value={item.price} onChange={(e) => setItems(items.map((row, i) => i === index ? { ...row, price: Number(e.target.value) } : row))} />
            <button onClick={() => setItems(items.filter((_, i) => i !== index))}>Убрать строку</button>
          </div>
        ))}
        <button className="mt-2 text-sm" onClick={() => setItems([...items, emptyItem()])}>Добавить строку</button>
        <p className="mt-3 font-medium">Итого: {total.toFixed(2).replace(".", ",")} руб.</p>
        <div className="mt-4 flex gap-2">
          <button className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white" onClick={printWaybill}>Печать</button>
          <button className="rounded-full border px-4 py-2 text-sm" onClick={() => { setItems([emptyItem()]); setSeriesNumber(""); }}>Новая накладная</button>
        </div>
      </div>
      <div className="mt-4 rounded-2xl border bg-white p-4">
        <h2 className="font-medium">История накладных</h2>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">Пока пусто. Накладная сохраняется здесь, когда вы нажимаете «Печать».</p>
        ) : (
          <ul className="mt-2 text-sm">
            {history.map((item) => (
              <li key={item.id}>{item.seriesNumber || "без номера"} · {item.date} · {item.total.toFixed(2)} руб.</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
