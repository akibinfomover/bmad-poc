import { NextResponse } from "next/server";
import { handleGetBuyerProfile, handlePatchBuyerProfile } from "@/features/account/http";
import { getSessionCookieName } from "@/lib/auth/session";

export async function GET(request) {
  const token = request.cookies.get(getSessionCookieName())?.value;
  const response = await handleGetBuyerProfile(token);
  return NextResponse.json(response.body, { status: response.status });
}

export async function PATCH(request) {
  const token = request.cookies.get(getSessionCookieName())?.value;
  const payload = await request.json().catch(() => null);
  const response = await handlePatchBuyerProfile(payload, token);
  return NextResponse.json(response.body, { status: response.status });
}
