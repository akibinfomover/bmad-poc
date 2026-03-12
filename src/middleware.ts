import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
   const { pathname } = request.nextUrl;
   const accountPagePath = pathname.startsWith("/account") && pathname !== "/account";
   const accountApiPath = pathname.startsWith("/api/account");
   const protectedPath = accountApiPath;

   if (!protectedPath) {
      return NextResponse.next();
   }

   if (pathname === "/api/account/protected") {
      return NextResponse.next();
   }

   const verifyUrl = new URL("/api/account/protected", request.url);
   const verification = await fetch(verifyUrl, {
      method: "GET",
      headers: {
         cookie: request.headers.get("cookie") ?? "",
      },
   }).catch(() => null);

   if (!verification || !verification.ok) {
      return NextResponse.json(
         {
            error: {
               code: "UNAUTHORIZED",
               message: "Authentication is required.",
            },
         },
         { status: 401 },
      );
   }

   return NextResponse.next();
}

export const config = {
   matcher: ["/account/:path*", "/api/account/:path*"],
};
