import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { withStore } from "@/lib/store";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as { ids?: number[] };
  const ids = body.ids ?? [];
  await withStore((store) => {
    for (const order of store.orders) {
      if (ids.includes(order.id) && order.track) order.printed = true;
    }
  });
  return NextResponse.json({
    success: true,
    stub: true,
    message: "Заказы помечены распечатанными. Задание на принтер не отправлялось.",
  });
}
