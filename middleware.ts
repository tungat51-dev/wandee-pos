import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_TOKEN } from "@/lib/constants";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin/login")) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/menu")) {
    const ok = req.cookies.get(SESSION_COOKIE)?.value === SESSION_TOKEN;
    if (!ok) {
      if (pathname.startsWith("/api")) {
        if (req.method === "GET") return NextResponse.next();
        return new NextResponse(JSON.stringify({ error: "ไม่ได้รับอนุญาต" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/menu/:path*"],
};
