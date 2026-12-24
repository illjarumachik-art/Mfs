import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { readStore, withStore } from "@/lib/store";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const store = await readStore();
  return NextResponse.json({
    success: true,
    shop: store.shop,
    user: auth.user,
    soundEnabled: store.settings.soundEnabled,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const body = (await request.json()) as { soundEnabled?: boolean };
  const settings = await withStore((store) => {
    if (typeof body.soundEnabled === "boolean") store.settings.soundEnabled = body.soundEnabled;
    return store.settings;
  });
  return NextResponse.json({ success: true, soundEnabled: settings.soundEnabled });
}
