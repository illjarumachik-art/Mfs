import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { withStore } from "@/lib/store";

function render(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as { ids?: number[]; templateId?: string };
  const logged = await withStore((store) => {
    const template =
      store.settings.smsTemplates.find((item) => item.id === body.templateId) ??
      store.settings.smsTemplates[0];
    const entries = [];
    for (const order of store.orders.filter((item) => (body.ids ?? []).includes(item.id))) {
      const text = render(template.text, {
        name: order.customerName.split(" ")[0] || order.customerName,
        id: String(order.id),
        product: order.items[0]?.name ?? "",
        count: `${order.items.reduce((sum, item) => sum + item.qty, 0)} шт.`,
        price: order.total.toFixed(2),
        track: order.track || "в обработке",
        track_link: order.track ? `local-track://${order.track}` : "",
        ops: order.opsQuery || order.index,
        index: order.index,
        address: order.directoryAddress || order.landingAddress,
        city: order.city,
        delivery: order.service === "belpost" ? "Белпочта" : "Европочта",
        phone: order.phone,
      });
      const entry = {
        id: `sms-${Date.now()}-${order.id}`,
        at: new Date().toISOString(),
        orderId: order.id,
        phone: order.phone,
        text,
        stub: true as const,
      };
      store.smsLog.push(entry);
      entries.push(entry);
    }
    return entries;
  });
  return NextResponse.json({
    success: true,
    stub: true,
    message: "SMS не отправлялись. Текст записан в локальный журнал заглушки.",
    logged,
  });
}
