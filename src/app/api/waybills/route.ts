import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { withStore } from "@/lib/store";
import type { Waybill } from "@/lib/types";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as Omit<Waybill, "id" | "createdAt" | "total">;
  const waybill = await withStore((store) => {
    const total = (body.items || []).reduce((sum, item) => sum + item.qty * item.price, 0);
    const created: Waybill = {
      ...body,
      id: `tn-${Date.now()}`,
      createdAt: new Date().toISOString(),
      total,
    };
    store.waybills.unshift(created);
    return created;
  });
  return NextResponse.json({
    success: true,
    stub: true,
    message: "Накладная сохранена локально. Печать на принтер не отправлялась.",
    waybill,
  });
}
