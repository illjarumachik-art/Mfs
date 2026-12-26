import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { orderTotal } from "@/lib/statuses";
import { readStore, withStore } from "@/lib/store";
import type { Order } from "@/lib/types";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const store = await readStore();
  return NextResponse.json({
    success: true,
    shop: store.shop,
    user: {
      firstName: auth.user!.firstName,
      lastName: auth.user!.lastName,
      role: auth.user!.role,
    },
    orders: store.orders,
    settings: {
      customStatuses: store.settings.customStatuses,
      soundEnabled: store.settings.soundEnabled,
      belpostTariffs: store.settings.belpostTariffs,
      europostOpsStart: store.settings.europostOpsStart,
      senderName: store.settings.senderName,
      senderPhone: store.settings.senderPhone,
      senderAddress: store.settings.senderAddress,
      senderIndex: store.settings.senderIndex,
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as Partial<Order>;
  const created = await withStore((store) => {
    const items = body.items?.length ? body.items : [{ name: "", qty: 1, price: 0 }];
    const order: Order = {
      id: store.nextOrderId++,
      createdAt: new Date().toISOString(),
      city: body.city || "Минск",
      customerName: body.customerName || "",
      phone: body.phone || "+375",
      source: body.source || "manual",
      items,
      total: orderTotal(items),
      service: body.service || "belpost",
      tariff: body.tariff || "Лайт",
      landingAddress: body.landingAddress || "",
      directoryAddress: body.directoryAddress || "",
      region: body.region || "",
      district: body.district || "",
      street: body.street || "",
      house: body.house || "",
      building: body.building || "",
      apartment: body.apartment || "",
      index: body.index || "",
      addressOk: Boolean(body.addressOk),
      posteRestante: Boolean(body.posteRestante),
      opsQuery: body.opsQuery || "",
      opsId: body.opsId || "",
      codPayer: body.codPayer || "recipient",
      inspectContents: Boolean(body.inspectContents),
      shippingPaidByRecipient: Boolean(body.shippingPaidByRecipient),
      deliveryStatus: "Оформляется",
      comment: body.comment || "",
      landingNote: body.landingNote || "",
      status: body.status || "new",
      statusLocked: false,
      track: body.track || "",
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
    store.orders.unshift(order);
    return order;
  });
  return NextResponse.json({ success: true, order: created });
}

export async function PATCH(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as Partial<Order> & { id?: number; ids?: number[]; status?: string };
  const updated = await withStore((store) => {
    const ids = body.ids ?? (body.id ? [body.id] : []);
    const changed: Order[] = [];
    for (const order of store.orders) {
      if (!ids.includes(order.id)) continue;
      if (body.status) {
        order.status = body.status;
        order.statusLocked = true;
        if (body.status === "delivered") order.deliveredAt = new Date().toISOString();
      }
      if (body.id === order.id) {
        const rest = { ...body };
        delete rest.ids;
        delete rest.id;
        Object.assign(order, rest);
        if (body.items) order.total = orderTotal(body.items);
      }
      changed.push(order);
    }
    return changed;
  });
  return NextResponse.json({ success: true, orders: updated });
}
