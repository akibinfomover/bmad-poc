import { NextResponse } from "next/server";
import { handleVerify } from "@/features/auth/http";

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  const headers = Object.fromEntries(request.headers.entries());
  const response = await handleVerify(payload, headers);
  return NextResponse.json(response.body, { status: response.status });
}
