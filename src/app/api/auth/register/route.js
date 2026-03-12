import { NextResponse } from "next/server";
import { handleRegister } from "@/features/auth/http";

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  const headers = Object.fromEntries(request.headers.entries());
  const response = await handleRegister(payload, headers);
  return NextResponse.json(response.body, { status: response.status });
}
