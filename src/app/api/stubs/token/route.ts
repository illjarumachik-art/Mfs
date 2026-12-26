import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api";
import { checkPostalToken, type PostalService } from "@/lib/postalToken";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const body = (await request.json().catch(() => ({}))) as { service?: PostalService; token?: string };
  const service = body.service === "belpost" ? "belpost" : "europost";
  const result = checkPostalToken(service, body.token ?? "");

  return NextResponse.json({
    success: result.ok,
    stub: true,
    message: result.message,
  });
}
