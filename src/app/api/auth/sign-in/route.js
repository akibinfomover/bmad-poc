import { NextResponse } from "next/server";
import { handleSignIn } from "@/features/auth/http";
import { getSessionCookieName, getSessionCookieOptions } from "@/lib/auth/session";

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  const headers = Object.fromEntries(request.headers.entries());
  const response = await handleSignIn(payload, headers);

  const nextResponse = NextResponse.json(response.body, {
    status: response.status,
  });

  if (response.sessionToken) {
    nextResponse.cookies.set(
      getSessionCookieName(),
      response.sessionToken,
      getSessionCookieOptions(),
    );
  }

  return nextResponse;
}
