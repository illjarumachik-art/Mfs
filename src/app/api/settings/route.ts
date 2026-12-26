import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { checkPostalToken } from "@/lib/postalToken";
import { readStore, withStore } from "@/lib/store";
import type { Settings } from "@/lib/types";

function publicSettings(settings: Settings, users: { firstName: string; lastName: string; email: string; role: string }[]) {
  return {
    ...settings,
    belpostApiKey: settings.belpostApiKey ? `скрыт, last4 ${settings.belpostApiKey.slice(-4)}` : "",
    europostToken: settings.europostToken ? `скрыт, last4 ${settings.europostToken.slice(-4)}` : "",
    smsToken: settings.smsToken ? "скрыт" : "",
    users,
  };
}

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const store = await readStore();
  return NextResponse.json({
    success: true,
    shop: store.shop,
    settings: publicSettings(
      store.settings,
      store.users.map((user) => ({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      })),
    ),
  });
}

export async function PUT(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as Partial<Settings> & {
    belpostApiKeyRaw?: string;
    europostTokenRaw?: string;
    smsTokenRaw?: string;
  };
  if (body.belpostApiKeyRaw) {
    const check = checkPostalToken("belpost", body.belpostApiKeyRaw);
    if (!check.ok) return NextResponse.json({ success: false, error: check.message }, { status: 400 });
  }
  if (body.europostTokenRaw) {
    const check = checkPostalToken("europost", body.europostTokenRaw);
    if (!check.ok) return NextResponse.json({ success: false, error: check.message }, { status: 400 });
  }
  const settings = await withStore((store) => {
    const next = { ...store.settings, ...body };
    if (body.belpostApiKeyRaw) next.belpostApiKey = body.belpostApiKeyRaw.trim();
    if (body.europostTokenRaw) next.europostToken = body.europostTokenRaw.trim();
    if (typeof body.smsTokenRaw === "string") next.smsToken = body.smsTokenRaw;
    delete (next as { belpostApiKeyRaw?: string }).belpostApiKeyRaw;
    delete (next as { europostTokenRaw?: string }).europostTokenRaw;
    delete (next as { smsTokenRaw?: string }).smsTokenRaw;
    store.settings = next;
    return store.settings;
  });
  return NextResponse.json({
    success: true,
    settings: publicSettings(settings, []),
  });
}
