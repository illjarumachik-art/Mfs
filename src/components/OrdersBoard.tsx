"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BellOff,
  CreditCard,
  HelpCircle,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Settings,
  Volume2,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { formatDateTime, formatMoney } from "@/lib/format";
import { BASE_STATUSES, statusLabel } from "@/lib/statuses";
import type { DeliveryService, Order, Shop } from "@/lib/types";
import { blankOrder, OrderModal } from "./OrderModal";

type Payload = {
  shop: Shop;
  user: { firstName: string; lastName: string };
  orders: Order[];
  settings: { customStatuses: string[]; soundEnabled: boolean; belpostTariffs: string[] };
};

export function OrdersBoard() {
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [query, setQuery] = useState("");
  const [service, setService] = useState<DeliveryService | "all">("all");
  const [track, setTrack] = useState<"all" | "none" | "has" | "print">("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<number[]>([]);
  const [pageSize, setPageSize] = useState(20);
  const [modal, setModal] = useState<Order | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [bulkMenu, setBulkMenu] = useState<"status" | "batch" | "print" | "sms" | null>(null);
  const [notice, setNotice] = useState("");
  const [check, setCheck] = useState<{ ready: number[]; fix: { id: number; problems: string[] }[]; service: DeliveryService } | null>(null);

  async function openLabels(ids: number[], format: "thermal-150" | "euro") {
    const chosen = orders.filter((order) => ids.includes(order.id));
    const printable = chosen.filter((order) => order.track && order.batchId);
    if (printable.length === 0) {
      setNotice("Сначала отправьте заявку в партию Белпочты или Европочты, затем печатайте этикетку.");
      return;
    }
    await stub("/api/stubs/print", { ids: printable.map((order) => order.id) });
    window.open(`/dashboard/print/labels?ids=${printable.map((order) => order.id).join(",")}&format=${format}`, "_blank");
  }
  const [csvOpen, setCsvOpen] = useState(false);
  const [csv, setCsv] = useState("id\n1");

  async function load() {
    const response = await fetch("/api/orders");
    if (response.status === 401) {
      router.push("/login");
      return;
    }
    setData(await response.json());
  }

  useEffect(() => {
    void load();
  }, []);

  const orders = data?.orders ?? [];
  const filtered = useMemo(() => {
    return orders.filter((order) => {
      if (status === "all" && order.status === "trash") return false;
      if (service !== "all" && order.service !== service) return false;
      if (track === "none" && order.track) return false;
      if (track === "has" && !order.track) return false;
      if (track === "print" && !(order.track && order.batchId && !order.printed)) return false;
      if (status !== "all" && order.status !== status) return false;
      const hay = `${order.customerName} ${order.phone} ${order.items.map((item) => item.name).join(" ")} ${order.batchId} ${order.track}`.toLowerCase();
      if (query && !hay.includes(query.toLowerCase())) return false;
      return true;
    });
  }, [orders, query, service, track, status]);

  const visible = filtered.slice(0, pageSize);
  const printCount = orders.filter((order) => order.track && order.batchId && !order.printed && order.status !== "trash").length;

  function countStatus(id: string) {
    return orders.filter((order) => {
      if (service !== "all" && order.service !== service) return false;
      if (id === "all") return order.status !== "trash";
      return order.status === id;
    }).length;
  }

  async function saveOrder(order: Order) {
    if (isNew) {
      await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
    } else {
      await fetch("/api/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
    }
    setModal(null);
    await load();
  }

  async function patchStatus(ids: number[], next: string) {
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, status: next }),
    });
    await load();
  }

  async function stub(url: string, body?: unknown) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await response.json();
    setNotice(json.message || "Готово");
    await load();
    return json;
  }

  if (!data) return <div className="p-8 text-sm text-zinc-500">Загрузка…</div>;

  return (
    <div>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-xs font-semibold text-white">my</div>
          <div>
            <div className="font-semibold">{APP_NAME}</div>
            <div className="text-xs text-zinc-500">
              {data.user.firstName} {data.user.lastName} · магазин #{data.shop.id}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button className="rounded-full border px-3 py-1.5" onClick={() => stub("/api/stubs/tracking")}>
            Обновить трекинг
          </button>
          <Link href="/dashboard/analytics" className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5">
            <BarChart3 size={14} /> Аналитика
          </Link>
          <Link href="/dashboard/stock" className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5">
            <Package size={14} /> Склад
          </Link>
          <Link href="/dashboard/help" title="Инструкции и FAQ" className="rounded-full border p-2">
            <HelpCircle size={16} />
          </Link>
          <button
            title="Выйти"
            className="rounded-full border p-2"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              router.push("/login");
            }}
          >
            <LogOut size={16} />
          </button>
          <Link href="/dashboard/billing" title="Подписка и оплата" className="rounded-full border p-2">
            <CreditCard size={16} />
          </Link>
          <Link href="/dashboard/settings" title="Настройки" className="rounded-full border p-2">
            <Settings size={16} />
          </Link>
          <button
            className="rounded-full border p-2"
            title={data.settings.soundEnabled ? "Звук новых заказов включён" : "Звук новых заказов выключен"}
            onClick={async () => {
              await fetch("/api/shop", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ soundEnabled: !data.settings.soundEnabled }),
              });
              await load();
            }}
          >
            {data.settings.soundEnabled ? <Volume2 size={16} /> : <BellOff size={16} />}
          </button>
          <button className="rounded-full border p-2" title="Обновить" onClick={() => load()}>
            <RefreshCw size={16} />
          </button>
          <button
            className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1.5 text-white"
            onClick={() => {
              setIsNew(true);
              setModal(blankOrder());
            }}
          >
            <Plus size={14} /> Новый заказ
          </button>
        </div>
      </header>

      <p className="mb-3 text-xs text-zinc-500">
        Локальная копия. Белпочта, Европочта, SMS и печать — заглушки, реальные службы не вызываются.
      </p>
      {notice ? <div className="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</div> : null}

      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <input
          className="mb-3 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
          placeholder="Клиент, телефон, товар, партия или трек"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="mb-2 flex flex-wrap gap-2">
          {[
            ["all", "Все службы"],
            ["belpost", "Белпочта"],
            ["europost", "Европочта"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setService(id as DeliveryService | "all")}
              className={`rounded-full px-3 py-1 text-sm ${service === id ? (id === "europost" ? "bg-red-600 text-white" : "bg-zinc-800 text-white") : "bg-zinc-100"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mb-2 flex flex-wrap gap-2">
          {[
            ["all", "Все треки"],
            ["none", "Без трека"],
            ["has", "С треком"],
            ["print", `К печати ${printCount}`],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTrack(id as typeof track)}
              className={`rounded-full px-3 py-1 text-sm ${track === id ? "bg-zinc-800 text-white" : "bg-zinc-100"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            onClick={() => setStatus("all")}
            className={`rounded-full px-3 py-1 text-sm ${status === "all" ? "bg-zinc-800 text-white" : "bg-zinc-100"}`}
          >
            Все {countStatus("all")}
          </button>
          {BASE_STATUSES.map((item) => (
            <button
              key={item.id}
              onClick={() => setStatus(item.id)}
              className={`rounded-full px-3 py-1 text-sm ${status === item.id ? "bg-zinc-800 text-white" : "bg-zinc-100"}`}
            >
              {statusLabel(item.id, service)} {countStatus(item.id)}
            </button>
          ))}
          {data.settings.customStatuses.map((item) => (
            <button
              key={item}
              onClick={() => setStatus(item)}
              className={`rounded-full px-3 py-1 text-sm ${status === item ? "bg-zinc-800 text-white" : "bg-zinc-100"}`}
            >
              {item} {countStatus(item)}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr>
                <th className="p-2">
                  <input
                    type="checkbox"
                    checked={visible.length > 0 && visible.every((order) => selected.includes(order.id))}
                    onChange={(event) => setSelected(event.target.checked ? visible.map((order) => order.id) : [])}
                  />
                </th>
                <th className="p-2">ID / {visible[0]?.city || "Минск"}</th>
                <th className="p-2">Клиент</th>
                <th className="p-2">Источник</th>
                <th className="p-2">Товар</th>
                <th className="p-2">Сумма</th>
                <th className="p-2">Доставка / Партия</th>
                <th className="p-2">Статус доставки</th>
                <th className="p-2">Коммент</th>
                <th className="p-2">Статус</th>
                <th className="p-2">Действия</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-zinc-500">
                    {track === "print"
                      ? "Очередь печати пуста — всё уже распечатано или нет заказов в партии с треком"
                      : orders.length === 0
                        ? "Нет заказов"
                        : "Заказов не найдено"}
                  </td>
                </tr>
              ) : (
                visible.map((order) => (
                  <tr key={order.id} className="border-t border-zinc-100 hover:bg-zinc-50">
                    <td className="p-2">
                      <input
                        type="checkbox"
                        checked={selected.includes(order.id)}
                        onChange={(event) =>
                          setSelected((prev) => (event.target.checked ? [...prev, order.id] : prev.filter((id) => id !== order.id)))
                        }
                      />
                    </td>
                    <td className="cursor-pointer p-2" onClick={() => { setIsNew(false); setModal(order); }}>
                      <div className="font-medium">#{order.id}</div>
                      <div className="text-xs text-zinc-500">{formatDateTime(order.createdAt)}</div>
                    </td>
                    <td className="cursor-pointer p-2" onClick={() => { setIsNew(false); setModal(order); }}>
                      <div>{order.customerName}</div>
                      <div className="whitespace-nowrap text-xs text-zinc-500">{order.phone}</div>
                    </td>
                    <td className="p-2">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-500" />
                    </td>
                    <td className="p-2">
                      {order.items.map((item) => item.name).join(", ")}
                      <div className="text-xs text-zinc-500">{order.items.reduce((sum, item) => sum + item.qty, 0)} шт.</div>
                    </td>
                    <td className="p-2">{formatMoney(order.total)}</td>
                    <td className="p-2">
                      <div>{order.service === "belpost" ? "Белпочта" : "Европочта"}</div>
                      <span className="rounded bg-blue-50 px-1.5 text-xs text-blue-700">{order.tariff}</span>
                      <div className="text-xs text-zinc-500">
                        {order.service === "europost" && order.opsQuery
                          ? order.opsQuery
                          : order.source === "manual"
                            ? `Вручную: ${order.city}`
                            : `С лендинга: ${order.landingAddress || order.city}`}
                      </div>
                      {order.track ? <div className="text-xs">{order.track}</div> : null}
                    </td>
                    <td className="p-2">{order.deliveryStatus}</td>
                    <td className="p-2">{order.comment || "—"}</td>
                    <td className="p-2">
                      <select
                        className="rounded-lg border px-2 py-1"
                        value={order.status}
                        onChange={(event) => patchStatus([order.id], event.target.value)}
                      >
                        {BASE_STATUSES.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                      {order.statusLocked ? <span title="Ручной статус"> 🔒</span> : null}
                    </td>
                    <td className="relative p-2">
                      <button onClick={() => setMenuId(menuId === order.id ? null : order.id)}>•••</button>
                      {menuId === order.id ? (
                        <div className="absolute right-2 z-10 rounded-xl border bg-white p-2 shadow">
                          <button
                            className="block w-full px-2 py-1 text-left text-sm"
                            onClick={() => {
                              void patchStatus([order.id], "trash");
                              setMenuId(null);
                            }}
                          >
                            В корзину
                          </button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center gap-3 text-sm text-zinc-500">
          <span>Отображать по:</span>
          <select className="rounded border px-2 py-1" value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
            <option>20</option>
            <option>50</option>
          </select>
          <span>Всего заказов: {filtered.length}</span>
        </div>
      </div>

      {selected.length > 0 ? (
        <div className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-zinc-900 px-3 py-2 text-sm text-white shadow-xl">
          <span className="rounded-full bg-white/10 px-2">{selected.length}</span>
          <button onClick={() => setSelected([])}>Снять выделение</button>
          <div className="relative">
            <button onClick={() => setBulkMenu(bulkMenu === "status" ? null : "status")}>Сменить статус</button>
            {bulkMenu === "status" ? (
              <div className="absolute bottom-8 left-0 rounded-xl bg-white p-2 text-zinc-800 shadow">
                {BASE_STATUSES.map((item) => (
                  <button
                    key={item.id}
                    className="block w-full px-2 py-1 text-left"
                    onClick={() => {
                      void patchStatus(selected, item.id);
                      setBulkMenu(null);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <button onClick={() => stub("/api/stubs/batch", { ids: selected, action: "remove" })}>Из партии</button>
          <div className="relative">
            <button onClick={() => setBulkMenu(bulkMenu === "batch" ? null : "batch")}>В партию</button>
            {bulkMenu === "batch" ? (
              <div className="absolute bottom-8 left-0 w-48 rounded-xl bg-white p-2 text-zinc-800 shadow">
                <button
                  className="block w-full px-2 py-1 text-left"
                  onClick={async () => {
                    const json = await stub("/api/stubs/batch", { ids: selected, service: "belpost" });
                    setCheck({ ready: json.ready, fix: json.fix, service: "belpost" });
                    setBulkMenu(null);
                  }}
                >
                  Белпочта
                </button>
                <button className="block w-full px-2 py-1 text-left" onClick={() => { setCsvOpen(true); setBulkMenu(null); }}>
                  Импорт CSV Белпочты
                </button>
                <button
                  className="block w-full px-2 py-1 text-left"
                  onClick={async () => {
                    const json = await stub("/api/stubs/batch", { ids: selected, service: "europost" });
                    setCheck({ ready: json.ready, fix: json.fix, service: "europost" });
                    setBulkMenu(null);
                  }}
                >
                  Европочта
                </button>
              </div>
            ) : null}
          </div>
          <div className="relative">
            <button onClick={() => setBulkMenu(bulkMenu === "print" ? null : "print")}>Печать</button>
            {bulkMenu === "print" ? (
              <div className="absolute bottom-8 left-0 w-48 rounded-xl bg-white p-2 text-zinc-800 shadow">
                <button
                  className="block w-full px-2 py-1 text-left"
                  onClick={async () => {
                    await openLabels(selected, "thermal-150");
                    setBulkMenu(null);
                  }}
                >
                  Печать Белпочта
                </button>
                <button
                  className="block w-full px-2 py-1 text-left"
                  onClick={async () => {
                    await openLabels(selected, "euro");
                    setBulkMenu(null);
                  }}
                >
                  Ярлыки Европочты
                </button>
              </div>
            ) : null}
          </div>
          <div className="relative">
            <button onClick={() => setBulkMenu(bulkMenu === "sms" ? null : "sms")}>SMS</button>
            {bulkMenu === "sms" ? (
              <div className="absolute bottom-8 left-0 w-48 rounded-xl bg-white p-2 text-zinc-800 shadow">
                {[
                  ["confirmed", "SMS принят"],
                  ["shipped", "SMS отправлен"],
                  ["ops", "SMS в ОПС"],
                  ["remind", "SMS напомин."],
                  ["confirmed", "Отправить выбранным"],
                ].map(([id, label]) => (
                  <button
                    key={label}
                    className="block w-full px-2 py-1 text-left"
                    onClick={() => {
                      void stub("/api/stubs/sms", { ids: selected, templateId: id });
                      setBulkMenu(null);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <button onClick={() => patchStatus(selected, "trash")}>В корзину</button>
        </div>
      ) : null}

      {modal ? (
        <OrderModal
          order={modal}
          isNew={isNew}
          tariffs={data.settings.belpostTariffs}
          customStatuses={data.settings.customStatuses}
          onClose={() => setModal(null)}
          onSave={saveOrder}
        />
      ) : null}

      {check ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5">
            <h2 className="text-lg font-semibold">
              Проверка перед {check.service === "europost" ? "Европочтой" : "Белпочтой"}
            </h2>
            <p className="mt-2 text-sm">Готовы к отправке: {check.ready.join(", ") || "нет"}</p>
            <div className="mt-2 text-sm">
              Нужно исправить:
              {check.fix.length === 0 ? " нет" : check.fix.map((item) => ` #${item.id} (${item.problems.join(", ")})`).join("; ")}
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              Партия ещё не создана — можно отменить. Заявка сохраняется в локальном кабинете{" "}
              {check.service === "europost" ? "Европочты" : "Белпочты"}, реальный API почты не вызывается.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setCheck(null)}>Отмена</button>
              <button
                className="rounded-full bg-zinc-900 px-4 py-2 text-white"
                disabled={check.ready.length === 0}
                onClick={async () => {
                  await stub("/api/stubs/batch", { ids: check.ready, service: check.service, action: "create" });
                  setCheck(null);
                }}
              >
                Создать партию
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {csvOpen ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5">
            <h2 className="text-lg font-semibold">Импорт CSV Белпочты</h2>
            <p className="mt-1 text-sm text-zinc-500">Локальная заглушка: укажите id заказов, реальный CSV Белпочты не загружается во внешний сервис.</p>
            <textarea className="mt-3 h-32 w-full rounded-xl border p-2" value={csv} onChange={(event) => setCsv(event.target.value)} />
            <div className="mt-3 flex justify-end gap-2">
              <button onClick={() => setCsvOpen(false)}>Отмена</button>
              <button
                className="rounded-full bg-zinc-900 px-4 py-2 text-white"
                onClick={async () => {
                  const ids = csv
                    .split(/\D+/)
                    .map(Number)
                    .filter(Boolean);
                  await stub("/api/stubs/batch", { ids, service: "belpost", action: "csv" });
                  setCsvOpen(false);
                }}
              >
                Импортировать
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
