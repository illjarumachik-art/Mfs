import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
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
  const settings = await withStore((store) => {
    const next = { ...store.settings, ...body };
    if (typeof body.belpostApiKeyRaw === "string") next.belpostApiKey = body.belpostApiKeyRaw;
    if (typeof body.europostTokenRaw === "string") next.europostToken = body.europostTokenRaw;
    if (typeof body.smsTokenRaw === "string") next.smsToken = body.smsTokenRaw;
    delete (next as { belpostApiKeyRaw?: string }).belpostApiKeyRaw;
    store.settings = next;
    return store.settings;
  });
  return NextResponse.json({ success: true, settings });
}
