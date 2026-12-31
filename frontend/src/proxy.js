import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

const AUTH_PATHS = new Set(["/sign-in", "/sign-up"]);
const PUBLIC_PATHS = new Set(["/", "/sign-in", "/sign-up"]);
const SESSION_COOKIE_NAME = "garasiu_session";

function getSigningSecret() {
  return process.env.JWT_SECRET || process.env.AUTH_SECRET || null;
}

function isValidSessionToken(token) {
  const secret = getSigningSecret();
  if (!secret || !token || typeof token !== "string") return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [encodedHeader, encodedPayload, providedSignature] = parts;
  if (!encodedHeader || !encodedPayload || !providedSignature) return false;

  try {
    const header = JSON.parse(
      Buffer.from(encodedHeader, "base64url").toString("utf8")
    );
    if (header?.alg !== "HS256") return false;
  } catch {
    return false;
  }

  const expectedSignature = createHmac("sha256", secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSignature);
  const expectedBuf = Buffer.from(expectedSignature);
  if (
    providedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return false;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );
    return Boolean(
      payload?.sub && payload?.exp && payload.exp * 1000 > Date.now()
    );
  } catch {
    return false;
  }
}

export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = isValidSessionToken(sessionToken);
  const isAuthRoute = AUTH_PATHS.has(pathname);
  const isPublicRoute = PUBLIC_PATHS.has(pathname);

  if (!isAuthenticated && !isPublicRoute) {
    const authUrl = new URL("/sign-in", request.url);
    if (pathname !== "/dashboard") {
      authUrl.searchParams.set("next", `${pathname}${search}`);
    }
    const response = NextResponse.redirect(authUrl);
    if (sessionToken) {
      response.cookies.delete(SESSION_COOKIE_NAME);
    }
    return response;
  }

  if (isAuthenticated && (isAuthRoute || pathname === "/")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|opengraph-image|twitter-image|img/|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|css|js|html)$).*)",
  ],
};
