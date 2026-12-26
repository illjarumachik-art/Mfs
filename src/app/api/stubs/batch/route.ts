import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { withStore } from "@/lib/store";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as {
    ids?: number[];
    service?: "belpost" | "europost";
    action?: "create" | "remove" | "csv";
    csv?: string;
  };
  const ids = body.ids ?? [];
  const service = body.service ?? "belpost";

  if (body.action === "remove") {
    const orders = await withStore((store) => {
      const changed = [];
      for (const order of store.orders) {
        if (!ids.includes(order.id)) continue;
        order.batchId = "";
        order.track = "";
        order.printed = false;
        if (order.status === "in_batch") order.status = "confirmed";
        order.deliveryStatus = "Оформляется";
        changed.push(order);
      }
      return changed;
    });
    return NextResponse.json({
      success: true,
      stub: true,
      message: "Заказы сняты с локальной партии. Реальный API почты не вызывался.",
      orders,
    });
  }

  const result = await withStore((store) => {
    const selected = store.orders.filter((order) => ids.includes(order.id));
    const ready = [];
    const fix = [];
    for (const order of selected) {
      const problems: string[] = [];
      if (!order.phone) problems.push("нет телефона");
      if (!order.customerName) problems.push("нет имени получателя");
      const belpostAddressReady =
        order.addressOk || order.posteRestante || Boolean(order.street && order.house && order.index);
      if (service === "belpost" && !belpostAddressReady) {
        problems.push("адрес не из справочника");
      }
      if (service === "europost" && !order.opsId && !order.opsQuery) {
        problems.push("не выбран ОПС выдачи");
      }
      if (problems.length) fix.push({ id: order.id, problems });
      else ready.push(order);
    }

    if (body.action !== "create" && body.action !== "csv") {
      return { preview: true, ready: ready.map((order) => order.id), fix };
    }

    const batchId = `${service === "belpost" ? "BP" : "EP"}-LOCAL-${Date.now()}`;
    for (const order of ready) {
      order.service = service;
      order.batchId = batchId;
      order.status = "in_batch";
      order.deliveryStatus = "В партии";
      if (service === "belpost" && order.street && order.house && order.index) {
        order.addressOk = true;
        if (!order.directoryAddress) {
          order.directoryAddress = [order.city, order.street, order.house].filter(Boolean).join(", ");
        }
      }
      order.track =
        service === "belpost"
          ? `PCLOCAL${String(order.id).padStart(6, "0")}BY`
          : `BYLOCAL${String(order.id).padStart(8, "0")}`;
      order.printed = false;
    }
    return { preview: false, batchId, ready: ready.map((order) => order.id), fix };
  });

  return NextResponse.json({
    success: true,
    stub: true,
    message:
      body.action === "create" || body.action === "csv"
        ? "Локальная партия создана. Реальные API Белпочты и Европочты не вызывались."
        : "Проверка выполнена локально.",
    ...result,
  });
}
