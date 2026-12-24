import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";

export async function POST() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  return NextResponse.json({
    success: true,
    stub: true,
    message: "Сообщение принято локально. Telegram поддержки не вызывался.",
  });
}
