/** Preserves legacy dashboard bookmarks by redirecting them to the current routes. */
import { NextResponse, type NextRequest } from "next/server";

// Keep bookmarks from the former mixed-case dashboard working.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/Dashboard") {
    const url = request.nextUrl.clone();
    url.pathname = url.searchParams.has("account") ? "/transactions" : "/dashboard";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: "/Dashboard" };
