"use client";

import { useMemo, useState } from "react";
import { Phone, Send } from "lucide-react";
import { digitsPhone, formatDateTime, formatMoney } from "@/lib/format";
import { BASE_STATUSES, orderTotal } from "@/lib/statuses";
import type { Order, OrderItem } from "@/lib/types";

const emptyItem = (): OrderItem => ({ name: "", qty: 1, price: 0 });

export function blankOrder(): Order {
  return {
    id: 0,
    createdAt: new Date().toISOString(),
    city: "Минск",
    customerName: "",
    phone: "+375",
    source: "manual",
    items: [emptyItem()],
    total: 0,
    service: "belpost",
    tariff: "Лайт",
    landingAddress: "",
    directoryAddress: "",
    region: "",
    district: "",
    street: "",
    house: "",
    building: "",
    apartment: "",
    index: "220000",
    addressOk: false,
    posteRestante: false,
    opsQuery: "",
    opsId: "",
    codPayer: "recipient",
    inspectContents: false,
    shippingPaidByRecipient: false,
    deliveryStatus: "Оформляется",
    comment: "",
    landingNote: "",
    status: "new",
    statusLocked: false,
    track: "",
    batchId: "",
    printed: false,
    site: "",
    ip: "",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    fbclid: "",
    ttclid: "",
    landingUrl: "",
  };
}

export function OrderModal({
  order,
  isNew,
  tariffs,
  customStatuses,
  onClose,
  onSave,
}: {
  order: Order;
  isNew: boolean;
  tariffs: string[];
  customStatuses: string[];
  onClose: () => void;
  onSave: (order: Order) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Order>({ ...order, items: order.items.map((item) => ({ ...item })) });
  const [saving, setSaving] = useState(false);
  const total = useMemo(() => orderTotal(draft.items), [draft.items]);
  const phoneDigits = digitsPhone(draft.phone);

  function patch(partial: Partial<Order>) {
    setDraft((prev) => ({ ...prev, ...partial }));
  }

  function patchItem(index: number, partial: Partial<OrderItem>) {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, ...partial } : item)),
    }));
  }

  async function save() {
    setSaving(true);
    await onSave({ ...draft, total });
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/35 p-4">
      <div
        className="my-6 w-full max-w-5xl rounded-2xl bg-white p-5 shadow-2xl"
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey || event.key === "Enter")) {
            if ((event.target as HTMLElement).tagName !== "TEXTAREA") {
              event.preventDefault();
              void save();
            }
          }
        }}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">{isNew ? "Новый заказ" : `Заказ #${draft.id}`}</h2>
            {!isNew ? (
              <p className="text-sm text-zinc-500">
                {formatDateTime(draft.createdAt)}, {draft.city}
              </p>
            ) : null}
          </div>
          <button onClick={onClose} className="text-xl text-zinc-400">
            ×
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <section>
            <h3 className="mb-3 font-medium">Клиент и доставка</h3>
            <label className="text-sm">Телефон</label>
            <div className="mt-1 flex gap-2">
              <input
                className="w-full rounded-xl border border-zinc-200 px-3 py-2"
                value={draft.phone}
                onChange={(event) => patch({ phone: event.target.value })}
              />
              <a className="rounded-xl border px-2 py-2" href={`tel:+${phoneDigits}`} title="Позвонить">
                <Phone size={16} />
              </a>
              <a className="rounded-xl border px-2 py-2" href={`https://t.me/+${phoneDigits}`} title="Telegram">
                <Send size={16} />
              </a>
              <a className="rounded-xl border px-2 py-2 text-xs" href={`viber://chat?number=%2B${phoneDigits}`}>
                Viber
              </a>
            </div>
            <label className="mt-3 block text-sm">ФИО клиента</label>
            <input
              className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2"
              placeholder="Иванов Иван Иванович"
              value={draft.customerName}
              onChange={(event) => patch({ customerName: event.target.value })}
            />
            <div className="mt-3 text-sm">Служба доставки</div>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                className={`rounded-xl px-3 py-2 text-sm ${draft.service === "belpost" ? "bg-blue-600 text-white" : "border"}`}
                onClick={() => patch({ service: "belpost" })}
              >
                Белпочта
              </button>
              <button
                className={`rounded-xl px-3 py-2 text-sm ${draft.service === "europost" ? "bg-red-600 text-white" : "border"}`}
                onClick={() => patch({ service: "europost", tariff: draft.tariff === "Лайт" ? "Стандарт" : draft.tariff })}
              >
                Европочта
              </button>
            </div>
            {draft.service === "belpost" ? (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Адрес по справочнику Белпочты</span>
                  <span className="text-zinc-400">город, улица, дом</span>
                </div>
                <input
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2"
                  placeholder="Например: Минск Есенина 47"
                  value={draft.directoryAddress}
                  onChange={(event) => patch({ directoryAddress: event.target.value })}
                />
                {draft.landingAddress ? (
                  <p className="text-xs text-zinc-500">Как на лендинге: {draft.landingAddress}</p>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  <input className="rounded-xl border px-3 py-2" placeholder="Город" value={draft.city} onChange={(e) => patch({ city: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="Район" value={draft.district} onChange={(e) => patch({ district: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="Область" value={draft.region} onChange={(e) => patch({ region: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="Улица" value={draft.street} onChange={(e) => patch({ street: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="д." value={draft.house} onChange={(e) => patch({ house: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="к." value={draft.building} onChange={(e) => patch({ building: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="кв." value={draft.apartment} onChange={(e) => patch({ apartment: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="Индекс" value={draft.index} onChange={(e) => patch({ index: e.target.value })} />
                </div>
                <div className="flex gap-2">
                  <button
                    className="rounded-full border px-3 py-1.5 text-sm"
                    onClick={() =>
                      patch({
                        addressOk: true,
                        directoryAddress: [draft.index, draft.city, draft.street, draft.house].filter(Boolean).join(", "),
                      })
                    }
                  >
                    Подобрать
                  </button>
                  <span className="self-center text-xs text-zinc-400">Справочник в копии локальный</span>
                </div>
                {draft.addressOk ? (
                  <p className="text-sm text-emerald-700">Адрес из справочника, можно отправлять</p>
                ) : (
                  <p className="text-xs text-zinc-500">Нет индекса или улицы? Добавьте район или возьмите индекс из справочника.</p>
                )}
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.posteRestante}
                    onChange={(event) => patch({ posteRestante: event.target.checked })}
                  />
                  До востребования
                </label>
                <p className="text-xs text-zinc-500">Партия уйдёт на отделение по индексу</p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <label className="text-sm">ОПС выдачи Европочты</label>
                <input
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2"
                  placeholder="Поиск: номер ОПС, город, улица…"
                  value={draft.opsQuery}
                  onChange={(event) => patch({ opsQuery: event.target.value, opsId: event.target.value ? "local" : "" })}
                />
                <div className="text-sm">Кто платит за наложенный платёж</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    className={`rounded-xl px-3 py-2 text-sm ${draft.codPayer === "recipient" ? "bg-zinc-800 text-white" : "border"}`}
                    onClick={() => patch({ codPayer: "recipient" })}
                  >
                    Получатель
                  </button>
                  <button
                    className={`rounded-xl px-3 py-2 text-sm ${draft.codPayer === "sender" ? "bg-zinc-800 text-white" : "border"}`}
                    onClick={() => patch({ codPayer: "sender" })}
                  >
                    Отправитель
                  </button>
                </div>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.inspectContents}
                    onChange={(event) => patch({ inspectContents: event.target.checked })}
                  />
                  <span>
                    Осмотр вложения
                    <span className="block text-xs text-zinc-500">Покупатель смотрит товар до оплаты наложенного платежа</span>
                  </span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.shippingPaidByRecipient}
                    onChange={(event) => patch({ shippingPaidByRecipient: event.target.checked })}
                  />
                  Оплата пересылки получателем
                </label>
              </div>
            )}
          </section>
          <section>
            <h3 className="mb-3 font-medium">Статус, логистика и товары</h3>
            <label className="text-sm">Статус заказа</label>
            <select
              className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2"
              value={draft.status}
              onChange={(event) => patch({ status: event.target.value, statusLocked: true })}
            >
              {BASE_STATUSES.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
              {customStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <div className="mt-2 flex flex-wrap gap-2">
              {["confirmed", "no_answer", "return_ops", "return_received", "cancelled"].map((status) => (
                <button
                  key={status}
                  className="rounded-full border px-3 py-1 text-xs"
                  onClick={() => patch({ status, statusLocked: true })}
                >
                  {BASE_STATUSES.find((item) => item.id === status)?.label}
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-zinc-50 p-3">
              <div className="text-sm font-medium">Логистика</div>
              {draft.service === "belpost" ? (
                <>
                  <label className="mt-2 block text-sm">Тариф Белпочты</label>
                  <select
                    className="mt-1 w-full rounded-xl border bg-white px-3 py-2"
                    value={draft.tariff}
                    onChange={(event) => patch({ tariff: event.target.value })}
                  >
                    {tariffs.map((tariff) => (
                      <option key={tariff}>{tariff} · до 0,5 кг</option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-zinc-500">пересылка ≈ 4,68 BYN (магазин)</p>
                </>
              ) : (
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input type="checkbox" defaultChecked />
                  Оплата пересылки получателем
                </label>
              )}
              <label className="mt-2 block text-sm">Трек-номер</label>
              <input
                className="mt-1 w-full rounded-xl border bg-white px-3 py-2"
                placeholder="Для QR box или исправления"
                value={draft.track}
                onChange={(event) => patch({ track: event.target.value })}
              />
            </div>
            <div className="mt-4">
              <div className="mb-2 text-sm font-medium">Состав заказа</div>
              <div className="grid grid-cols-[1fr_70px_80px_70px_32px] gap-2 text-xs text-zinc-500">
                <span>Товар</span>
                <span>Кол-во</span>
                <span>Цена</span>
                <span>Сумма</span>
                <span />
              </div>
              {draft.items.map((item, index) => (
                <div key={index} className="mt-2 grid grid-cols-[1fr_70px_80px_70px_32px] gap-2">
                  <input className="rounded-lg border px-2 py-1" value={item.name} onChange={(e) => patchItem(index, { name: e.target.value })} />
                  <input className="rounded-lg border px-2 py-1" type="number" value={item.qty} onChange={(e) => patchItem(index, { qty: Number(e.target.value) })} />
                  <input className="rounded-lg border px-2 py-1" type="number" value={item.price} onChange={(e) => patchItem(index, { price: Number(e.target.value) })} />
                  <div className="self-center text-sm">{(item.qty * item.price).toFixed(2)}</div>
                  <button
                    title="Удалить позицию"
                    onClick={() => patch({ items: draft.items.filter((_, i) => i !== index) })}
                  >
                    🗑
                  </button>
                </div>
              ))}
              <button className="mt-2 text-sm text-blue-700" onClick={() => patch({ items: [...draft.items, emptyItem()] })}>
                + Добавить товар
              </button>
            </div>
            <label className="mt-4 block text-sm">Внутренний комментарий</label>
            <textarea
              className="mt-1 h-20 w-full rounded-xl border px-3 py-2"
              placeholder="Для команды, клиент не видит"
              value={draft.comment}
              onChange={(event) => patch({ comment: event.target.value })}
            />
            <p className="text-xs text-zinc-500">
              {draft.service === "belpost"
                ? "На бланк Белпочты попадает, если это включено в настройках доставки"
                : "На бланк Европочты попадает, если это включено в настройках доставки"}
            </p>
            {draft.landingNote ? (
              <p className="mt-3 rounded-xl bg-zinc-50 p-3 text-xs text-zinc-600">{draft.landingNote}</p>
            ) : null}
            {!isNew ? (
              <details className="mt-3 text-xs text-zinc-500">
                <summary>Техническая информация</summary>
                <p>IP {draft.ip || "—"}</p>
                <p>Сайт {draft.site || "—"}</p>
                <p>utm_source {draft.utmSource || "—"}</p>
                <p>landing_url {draft.landingUrl || "—"}</p>
              </details>
            ) : null}
          </section>
        </div>
        <div className="mt-5 flex items-center justify-between border-t pt-4">
          <div>
            <div className="text-xs text-zinc-500">Итого</div>
            <div className="text-lg font-semibold">{formatMoney(total)}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-400">Enter сохранить</span>
            <button className="rounded-full px-4 py-2 text-sm" onClick={onClose}>
              Отмена
            </button>
            <button className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white" onClick={save} disabled={saving}>
              Сохранить заказ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
