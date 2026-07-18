import { NextResponse, NextRequest } from "next/server";

// Routes that should NOT be accessible once the user is logged in
const publicOnlyRoutes = ["/login", "/signup"];

// Routes any authenticated role may access. Note: /dashboard is deliberately
// NOT here -- like /restaurants, it's guest-browsable (matches quickdine's
// "Continue as Guest" flow landing on the Home dashboard with no account).
const authRoutes = ["/settings", "/my-orders", "/checkout"];

// Routes restricted to a single role
const restaurantRoutes = ["/restaurant"];
const adminRoutes = ["/admin"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value;

  const isPublicOnlyRoute = publicOnlyRoutes.some((route) => pathname.startsWith(route));
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  const isRestaurantRoute = restaurantRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isAdminRoute = adminRoutes.some((route) => pathname.startsWith(route)) && pathname !== "/admin/login";

  // Not logged in and trying to hit a protected route -> send to login
  if (!token && (isAuthRoute || isRestaurantRoute || isAdminRoute)) {
    const loginUrl = new URL(isAdminRoute ? "/admin/login" : "/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Already logged in and trying to hit login/signup -> send to their home
  if (token && isPublicOnlyRoute) {
    const dest = role === "restaurant" ? "/restaurant" : role === "admin" ? "/admin" : "/dashboard";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  // Logged in but wrong role for a role-restricted area
  if (token && isRestaurantRoute && role !== "restaurant") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (token && isAdminRoute && role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/login/:path*",
    "/signup",
    "/signup/:path*",
    "/dashboard/:path*",
    "/settings/:path*",
    "/my-orders/:path*",
    "/checkout/:path*",
    "/restaurant/:path*",
    "/admin/:path*",
  ],
};
