import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;

    // Public routes
    if (pathname === "/" || pathname === "/cadastro") {
      return NextResponse.next();
    }

    // Admin routes - check role from token
    if (pathname.startsWith("/admin")) {
      // For now, allow all authenticated users to access admin
      // We'll add role check on the page itself
      return NextResponse.next();
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/lab/:path*", "/banco/:path*", "/admin/:path*"],
};
