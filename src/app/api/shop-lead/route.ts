import { NextResponse } from "next/server";
import { landingBySlug } from "@/lib/landings";
import type { LeadInput } from "@/lib/leads";
import { readStore } from "@/lib/store";

const SHOP_SITE = "demo-shop.local";

function shopOrigin(request: Request) {
  const url = new URL(request.url);
  const host = (request.headers.get("host") || url.host).replace(/^0\.0\.0\.0(?=[:/]|$)/, "localhost");
  return `${url.protocol}//${host}`;
}

export async function POST(request: Request) {
  const body = (await request.json()) as LeadInput & { landing?: string };
  const phone = body.phone?.trim() ?? "";
  if (!phone) {
    return NextResponse.json({ success: false, error: "Укажите телефон" }, { status: 400 });
  }

  const landing = body.landing ? landingBySlug(body.landing) : null;
  if (body.landing && !landing) {
    return NextResponse.json({ success: false, error: "Неизвестный лендинг" }, { status: 400 });
  }

  const landingPath = landing ? `/landing/${landing.slug}` : "/shop";
  const store = await readStore();
  const leadUrl = new URL("/api/leads", request.url);
  const response = await fetch(leadUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": store.landingKey,
    },
    body: JSON.stringify({
      name: body.name?.trim() || "",
      phone,
      product: landing?.product || body.product?.trim() || "Товар",
      price: landing?.price ?? body.price ?? 0,
      quantity: body.quantity ?? 1,
      address: body.address?.trim() || "",
      comment: body.comment?.trim() || "",
      site: landing?.site || SHOP_SITE,
      landing_url: `${shopOrigin(request)}${landingPath}`,
      referrer_url: request.headers.get("referer") || `${shopOrigin(request)}${landingPath}`,
    }),
  });

  const data = (await response.json()) as {
    success?: boolean;
    id?: number;
    duplicate?: boolean;
    error?: string;
  };

  if (response.status === 409 && data.duplicate) {
    return NextResponse.json({
      success: true,
      duplicate: true,
      id: data.id,
      message: "Заявка принята",
    });
  }

  if (!response.ok || !data.success) {
    return NextResponse.json(
      { success: false, error: data.error || "Не удалось отправить заявку" },
      { status: response.status || 500 },
    );
  }

  return NextResponse.json({ success: true, id: data.id, message: "Заявка принята" });
}
