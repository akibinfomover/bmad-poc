import { NextResponse } from "next/server";
import { handleProtectedBuyerAccess } from "@/features/auth/http";
import { getSessionCookieName } from "@/lib/auth/session";

export async function GET(request) {
  const token = request.cookies.get(getSessionCookieName())?.value;
  const response = await handleProtectedBuyerAccess(token);
  return NextResponse.json(response.body, { status: response.status });
}
