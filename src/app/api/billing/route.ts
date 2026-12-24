import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { readStore } from "@/lib/store";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const store = await readStore();
  return NextResponse.json({
    success: true,
    shop: store.shop,
    settings: {
      senderName: store.settings.senderName,
      senderUnp: store.settings.senderUnp,
    },
    payments: store.payments,
  });
}
