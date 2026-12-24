import type { DeliveryService, OrderStatus } from "./types";

export const BASE_STATUSES: { id: OrderStatus; label: string; euroLabel?: string }[] = [
  { id: "new", label: "Новый" },
  { id: "confirmed", label: "Подтвержден" },
  { id: "in_batch", label: "В партии" },
  { id: "no_answer", label: "Недозвон" },
  { id: "shipped", label: "Отправлен", euroLabel: "В пути" },
  { id: "arrived_ops", label: "Прибыл в ОПС", euroLabel: "В ОПС выдачи" },
  { id: "delivered", label: "Вручен" },
  { id: "return_in_transit", label: "Возврат в пути" },
  { id: "return_ops", label: "Возврат в ОПС (Забрать)", euroLabel: "Возврат на ОПС (Забрать)" },
  { id: "return_received", label: "Возврат получен" },
  { id: "cancelled", label: "Отмена" },
  { id: "trash", label: "Корзина" },
];

export function statusLabel(
  status: OrderStatus,
  serviceFilter: DeliveryService | "all" = "all",
  custom: string[] = [],
) {
  const found = BASE_STATUSES.find((item) => item.id === status);
  if (found) {
    if (serviceFilter === "europost" && found.euroLabel) return found.euroLabel;
    return found.label;
  }
  if (custom.includes(status)) return status;
  return status;
}

export function orderTotal(items: { qty: number; price: number }[]) {
  return items.reduce((sum, item) => sum + item.qty * item.price, 0);
}
