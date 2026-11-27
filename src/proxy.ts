import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  //   console.log(pathname);

  //   anyone can visit
  const publicRoutes = [
    "/login",
    "/register",
    "/api/auth",
    "/favicon.ico",
    "/_next",
  ];

  //   no checks or block for public routes
  if (publicRoutes.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  //   token useCase = check user authentication + block from protected route
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });
  console.log(token);

  if (!token) {
    //token xaina = login ma redirect
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.url); //remembers where the user wanted to go before being redirected to login, so they can return there after successfully logging in.
    // console.log(loginUrl);
    return NextResponse.redirect(loginUrl);
  }

  // Sepecific api access to specific user eg: admin only /api/admin
  const role = token.role;
  if (pathname.startsWith("/user") && role !== "USER") {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }
  if (pathname.startsWith("/delivery") && role !== "DELIVERYGUY") {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }
  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next(); //If no token
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
