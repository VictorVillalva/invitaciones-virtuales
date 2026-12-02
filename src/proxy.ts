import { NextRequest, NextResponse } from "next/server";

const ADMIN_BASE_PATH = "/gestor-invitaciones/administrador";
const ADMIN_LOGIN_PATH = "/gestor-invitaciones/login";

function isAdminRoute(pathname: string): boolean {
  return (
    pathname === ADMIN_BASE_PATH ||
    pathname.startsWith(`${ADMIN_BASE_PATH}/`)
  );
}

function hasSyntacticallyPresentToken(request: NextRequest): boolean {
  const rawToken = request.cookies.get("token")?.value;
  if (!rawToken) return false;
  const trimmed = rawToken.trim();
  if (trimmed.length === 0) return false;
  // Rechaza caracteres de control inválidos en cabeceras HTTP sin asumir formato JWT
  if (/[\r\n\0]/.test(trimmed)) return false;
  return true;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isAdminRoute(pathname) && !hasSyntacticallyPresentToken(request)) {
    const redirectResponse = NextResponse.redirect(
      new URL(ADMIN_LOGIN_PATH, request.url)
    );
    redirectResponse.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    return redirectResponse;
  }

  const response = NextResponse.next();
  if (isAdminRoute(pathname)) {
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    response.headers.set("Pragma", "no-cache");
  }
  return response;
}

export const config = {
  matcher: [
    "/gestor-invitaciones/administrador",
    "/gestor-invitaciones/administrador/:path*",
  ],
};
