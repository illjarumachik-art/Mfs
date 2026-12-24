import { NextResponse } from "next/server";
import { orderTotal } from "@/lib/statuses";
import { readStore, withStore } from "@/lib/store";
import type { Order, OrderItem } from "@/lib/types";

export async function POST(request: Request) {
  const key = request.headers.get("x-api-key");
  const store = await readStore();
  if (!key || key !== store.landingKey) {
    return NextResponse.json({ success: false, error: "Неверный ключ" }, { status: 401 });
  }
  if (store.shop.status === "suspended") {
    return NextResponse.json({ success: false, error: "Магазин отключён" }, { status: 403 });
  }
  const body = (await request.json()) as {
    phone?: string;
    name?: string;
    product?: string;
    price?: number;
    quantity?: number;
    items?: OrderItem[];
    address?: string;
    site?: string;
  };
  if (!body.phone) {
    return NextResponse.json({ success: false, error: "Нужен phone" }, { status: 400 });
  }
  const items =
    body.items?.length
      ? body.items
      : [{ name: body.product || "Товар", qty: body.quantity || 1, price: Number(body.price) || 0 }];

  const order = await withStore((draft) => {
    draft.settings.landingKeyUsed = true;
    const created: Order = {
      id: draft.nextOrderId++,
      createdAt: new Date().toISOString(),
      city: "Минск",
      customerName: body.name || "",
      phone: body.phone!,
      source: "landing",
      items,
      total: orderTotal(items),
      service: "belpost",
      tariff: "Лайт",
      landingAddress: body.address || "",
      directoryAddress: body.address || "",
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
      comment: "",
      landingNote: `Источник: лендинг | Адрес: ${body.address || "—"}`,
      status: "new",
      statusLocked: false,
      track: "",
      batchId: "",
      printed: false,
      site: body.site || "",
      ip: "",
      utmSource: "",
      utmMedium: "",
      utmCampaign: "",
      fbclid: "",
      ttclid: "",
      landingUrl: "",
    };
    draft.orders.unshift(created);
    return created;
  });
  return NextResponse.json({ success: true, id: order.id });
}

export async function GET() {
  return NextResponse.json({ success: false, error: "Method Not Allowed" }, { status: 405, headers: { Allow: "OPTIONS, POST" } });
}
