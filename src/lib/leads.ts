import { digitsPhone } from "./format";
import { orderTotal } from "./statuses";
import type { Order, OrderItem, Store } from "./types";

export const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

export type LeadItemInput = {
  name?: string;
  qty?: number;
  quantity?: number;
  price?: number;
  link?: string;
};

export type LeadInput = {
  phone?: string;
  name?: string;
  product?: string;
  price?: number | string;
  quantity?: number | string;
  items?: LeadItemInput[];
  address?: string;
  site?: string;
  notes?: string;
  comment?: string;
  total_price?: number | string;
  landing_url?: string;
  referrer_url?: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  fbclid?: string;
  ttclid?: string;
};

export function normalizePhone(phone: string) {
  return digitsPhone(phone);
}

export function mapLeadItems(body: LeadInput): OrderItem[] {
  if (body.items?.length) {
    return body.items.map((item) => ({
      name: item.name?.trim() || "Товар",
      qty: Number(item.qty ?? item.quantity ?? 1) || 1,
      price: Number(item.price) || 0,
    }));
  }
  return [
    {
      name: body.product?.trim() || "Товар",
      qty: Number(body.quantity) || 1,
      price: Number(body.price) || 0,
    },
  ];
}

export function findRecentPhoneOrder(store: Store, phone: string, now = Date.now()) {
  const digits = normalizePhone(phone);
  if (!digits) return null;
  return (
    store.orders.find((order) => {
      if (normalizePhone(order.phone) !== digits) return false;
      const created = new Date(order.createdAt).getTime();
      return Number.isFinite(created) && now - created < DUPLICATE_WINDOW_MS;
    }) ?? null
  );
}

export function cityFromAddress(address: string) {
  const first = address.split(",")[0]?.trim();
  return first || "Минск";
}

export function buildLeadOrder(store: Store, body: LeadInput): Order {
  const items = mapLeadItems(body);
  const address = (body.address || "").trim();
  const site = (body.site || "").trim();
  const noteParts = [
    `Источник: заявка сайта`,
    address ? `Адрес: ${address}` : "",
    body.referrer_url || body.referrer ? `referrer: ${body.referrer_url || body.referrer}` : "",
    body.notes || body.comment ? `Комментарий: ${body.notes || body.comment}` : "",
  ].filter(Boolean);

  return {
    id: store.nextOrderId++,
    createdAt: new Date().toISOString(),
    city: cityFromAddress(address),
    customerName: (body.name || "").trim(),
    phone: (body.phone || "").trim(),
    source: "landing",
    items,
    total: orderTotal(items),
    service: "belpost",
    tariff: "Лайт",
    landingAddress: address,
    directoryAddress: address,
    region: "",
    district: "",
    street: "",
    house: "",
    building: "",
    apartment: "",
    index: "",
    addressOk: false,
    posteRestante: false,
    opsQuery: "",
    opsId: "",
    codPayer: "recipient",
    inspectContents: false,
    shippingPaidByRecipient: false,
    deliveryStatus: "Оформляется",
    comment: (body.notes || body.comment || "").trim(),
    landingNote: noteParts.join(" | "),
    status: "new",
    statusLocked: false,
    track: "",
    batchId: "",
    printed: false,
    site,
    ip: "",
    utmSource: body.utm_source || "",
    utmMedium: body.utm_medium || "",
    utmCampaign: body.utm_campaign || "",
    fbclid: body.fbclid || "",
    ttclid: body.ttclid || "",
    landingUrl: body.landing_url || "",
  };
}
