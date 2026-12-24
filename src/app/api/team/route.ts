import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { hashPassword } from "@/lib/password";
import { withStore } from "@/lib/store";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  if (auth.user!.role !== "owner") {
    return NextResponse.json({ success: false, error: "Недостаточно прав" }, { status: 403 });
  }
  const body = (await request.json()) as {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
  };
  if (!body.email || !body.password || body.password.length < 8) {
    return NextResponse.json({ success: false, error: "Email и пароль (≥8) обязательны" }, { status: 400 });
  }
  const user = await withStore((store) => {
    const created = {
      id: `op-${Date.now()}`,
      firstName: body.firstName || "",
      lastName: body.lastName || "",
      email: body.email!.trim().toLowerCase(),
      passwordHash: hashPassword(body.password!),
      role: "operator" as const,
    };
    store.users.push(created);
    return { id: created.id, email: created.email, firstName: created.firstName, lastName: created.lastName };
  });
  return NextResponse.json({ success: true, user });
}
