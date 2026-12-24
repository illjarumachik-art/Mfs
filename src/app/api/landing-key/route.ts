import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { withStore } from "@/lib/store";

export async function POST() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const key = `crm_local_${randomBytes(8).toString("hex")}`;
  await withStore((store) => {
    store.landingKey = key;
    store.settings.landingKeyMasked = `crm_local_…${key.slice(-4)}`;
    store.settings.landingKeyUsed = false;
  });
  return NextResponse.json({
    success: true,
    key,
    message: "Выпущен локальный ключ копии. Это не ключ боевого кабинета.",
  });
}
