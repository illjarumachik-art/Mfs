import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { readStore, withStore } from "@/lib/store";

function reservedQty(orders: { status: string; items: { name: string; qty: number }[] }[], name: string) {
  const shipped = new Set(["shipped", "arrived_ops", "delivered", "return_in_transit", "return_ops"]);
  return orders
    .filter((order) => shipped.has(order.status))
    .reduce(
      (sum, order) =>
        sum + order.items.filter((item) => item.name === name).reduce((inner, item) => inner + item.qty, 0),
      0,
    );
}

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const store = await readStore();
  const fromOrders = new Map<string, number>();
  for (const order of store.orders) {
    if (order.status === "trash" || order.status === "cancelled") continue;
    for (const item of order.items) {
      fromOrders.set(item.name, (fromOrders.get(item.name) ?? 0) + item.qty);
    }
  }
  return NextResponse.json({
    success: true,
    items: store.stock.map((item) => ({
      ...item,
      reserved: reservedQty(store.orders, item.name),
      balance: item.qty - reservedQty(store.orders, item.name),
    })),
    fromOrders: [...fromOrders.entries()].map(([name, qty]) => ({ name, qty })),
    waybills: store.waybills,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as { name?: string; sku?: string; qty?: number };
  if (!body.name?.trim()) {
    return NextResponse.json({ success: false, error: "Укажите название" }, { status: 400 });
  }
  const item = await withStore((store) => {
    const created = {
      id: `sku-${Date.now()}`,
      name: body.name!.trim(),
      sku: body.sku?.trim() || "",
      qty: Number(body.qty) || 0,
    };
    store.stock.push(created);
    return created;
  });
  return NextResponse.json({ success: true, item });
}
