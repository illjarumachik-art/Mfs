import { NextResponse } from "next/server";
import { buildLeadOrder, findRecentPhoneOrder, type LeadInput } from "@/lib/leads";
import { readStore, withStore } from "@/lib/store";

async function readLeadBody(request: Request): Promise<LeadInput> {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await request.json()) as LeadInput;
  }
  const form = await request.formData();
  const body: LeadInput = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") {
      (body as Record<string, string>)[key] = value;
    }
  }
  return body;
}

export async function POST(request: Request) {
  const key = request.headers.get("x-api-key");
  const store = await readStore();
  if (!key || key !== store.landingKey) {
    return NextResponse.json({ success: false, error: "Неверный ключ" }, { status: 401 });
  }
  if (store.shop.status === "suspended") {
    return NextResponse.json({ success: false, error: "Магазин отключён" }, { status: 403 });
  }

  const body = await readLeadBody(request);
  if (!body.phone?.trim()) {
    return NextResponse.json({ success: false, error: "Нужен phone" }, { status: 400 });
  }

  const duplicate = findRecentPhoneOrder(store, body.phone);
  if (duplicate) {
    return NextResponse.json(
      {
        success: false,
        duplicate: true,
        error: "Повторная заявка с этого телефона в течение 10 минут отклонена",
        existingId: duplicate.id,
      },
      { status: 409 },
    );
  }

  const order = await withStore((draft) => {
    const again = findRecentPhoneOrder(draft, body.phone!);
    if (again) return { duplicate: again };
    draft.settings.landingKeyUsed = true;
    const created = buildLeadOrder(draft, body);
    draft.orders.unshift(created);
    return { created };
  });

  if ("duplicate" in order && order.duplicate) {
    return NextResponse.json(
      {
        success: false,
        duplicate: true,
        error: "Повторная заявка с этого телефона в течение 10 минут отклонена",
        existingId: order.duplicate.id,
      },
      { status: 409 },
    );
  }

  return NextResponse.json({ success: true, id: order.created!.id });
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method Not Allowed" },
    { status: 405, headers: { Allow: "OPTIONS, POST" } },
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: { Allow: "OPTIONS, POST" } });
}
