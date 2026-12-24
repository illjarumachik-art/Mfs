import { NextResponse } from "next/server";
import { createSession, verifyPassword } from "@/lib/auth";
import { readStore } from "@/lib/store";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; password?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const store = await readStore();
  const user = store.users.find((item) => item.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ success: false, error: "Неверный email или пароль" }, { status: 401 });
  }
  await createSession(user.id);
  return NextResponse.json({ success: true, role: user.role });
}
