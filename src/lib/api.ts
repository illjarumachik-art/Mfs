import { NextResponse } from "next/server";
import { getSessionUser } from "./auth";

export function unauthorized() {
  return NextResponse.json({ success: false, error: "Не авторизован" }, { status: 401 });
}

export async function requireApiUser() {
  const user = await getSessionUser();
  if (!user) return { user: null, error: unauthorized() };
  return { user, error: null };
}
