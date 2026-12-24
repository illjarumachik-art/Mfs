import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { withStore } from "@/lib/store";

const NEXT: Record<string, { status: string; delivery: string }> = {
  in_batch: { status: "shipped", delivery: "В пути" },
  shipped: { status: "arrived_ops", delivery: "Прибыло в ОПС" },
  arrived_ops: { status: "arrived_ops", delivery: "Ожидает в отделении" },
};

export async function POST() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const updated = await withStore((store) => {
    const changed = [];
    for (const order of store.orders) {
      if (!order.track || order.statusLocked) continue;
      const next = NEXT[order.status];
      if (!next) continue;
      order.status = next.status;
      order.deliveryStatus = next.delivery;
      changed.push(order.id);
    }
    return changed;
  });
  return NextResponse.json({
    success: true,
    stub: true,
    message: "Трекинг обновлён локальной заглушкой. Почтовые API не опрашивались.",
    updated,
  });
}
