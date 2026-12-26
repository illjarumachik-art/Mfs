import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { ensureQuarterDemoOrders, quarterDemoExpected } from "@/lib/quarterDemo";
import { withStore } from "@/lib/store";

export async function POST() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const result = await withStore((store) => ensureQuarterDemoOrders(store));
  return NextResponse.json({ success: true, ...result, expected: quarterDemoExpected() });
}
