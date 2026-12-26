import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { readStore } from "@/lib/store";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const url = new URL(request.url);
  const from = url.searchParams.get("from") || "2026-12-01";
  const to = url.searchParams.get("to") || "2026-12-24";
  const store = await readStore();
  const fromDate = new Date(`${from}T00:00:00`);
  const toDate = new Date(`${to}T23:59:59`);

  const delivered = store.orders.filter((order) => {
    if (order.status !== "delivered") return false;
    const stamp = new Date(order.deliveredAt || order.createdAt);
    return stamp >= fromDate && stamp <= toDate;
  });
  const inTransit = store.orders.filter((order) =>
    ["shipped", "arrived_ops", "in_batch"].includes(order.status),
  );
  const soldMap = new Map<string, { name: string; qty: number; sum: number }>();
  for (const order of delivered) {
    for (const item of order.items) {
      const prev = soldMap.get(item.name) ?? { name: item.name, qty: 0, sum: 0 };
      prev.qty += item.qty;
      prev.sum += item.qty * item.price;
      soldMap.set(item.name, prev);
    }
  }
  const revenue = delivered.reduce((sum, order) => sum + order.total, 0);
  const soldQty = delivered.reduce(
    (sum, order) => sum + order.items.reduce((inner, item) => inner + item.qty, 0),
    0,
  );
  const monthMap = new Map<string, { month: string; revenue: number; delivered: number }>();
  for (const order of delivered) {
    const stamp = new Date(order.deliveredAt || order.createdAt);
    const month = `${stamp.getFullYear()}-${String(stamp.getMonth() + 1).padStart(2, "0")}`;
    const prev = monthMap.get(month) ?? { month, revenue: 0, delivered: 0 };
    prev.revenue += order.total;
    prev.delivered += 1;
    monthMap.set(month, prev);
  }
  return NextResponse.json({
    success: true,
    from,
    to,
    revenue,
    delivered: delivered.length,
    soldQty,
    avg: delivered.length ? revenue / delivered.length : 0,
    products: [...soldMap.values()],
    months: [...monthMap.values()].sort((a, b) => a.month.localeCompare(b.month)),
    inTransitCount: inTransit.length,
    inTransitSum: inTransit.reduce((sum, order) => sum + order.total, 0),
  });
}
