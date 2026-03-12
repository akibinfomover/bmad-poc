import { NextResponse } from "next/server";
import { handleSignOutWithToken } from "@/features/auth/http";
import { getSessionCookieName, getSessionCookieOptions } from "@/lib/auth/session";

export async function POST(request) {
  const token = request.cookies.get(getSessionCookieName())?.value;
  const response = handleSignOutWithToken(token);
  const nextResponse = NextResponse.json(response.body, {
    status: response.status,
  });

  if (response.clearSession) {
    nextResponse.cookies.set(getSessionCookieName(), "", {
      ...getSessionCookieOptions(),
      maxAge: 0,
    });
  }

  return nextResponse;
}
