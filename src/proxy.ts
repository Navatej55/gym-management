import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { UserRole } from "@/types/database";

const ROLE_HOME: Record<UserRole, string> = {
  super_admin: "/admin",
  manager: "/manager",
  trainer: "/trainer",
  user: "/member",
};

const ROUTE_ROLE_PREFIXES: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: "/admin", roles: ["super_admin"] },
  { prefix: "/manager", roles: ["manager"] },
  { prefix: "/trainer", roles: ["trainer"] },
  { prefix: "/member", roles: ["user"] },
];

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // NFC Simulator is a kiosk-style route accessible directly
  if (pathname.startsWith("/nfc-simulator")) {
    return supabaseResponse;
  }

  // Unauthenticated users trying to access protected routes -> /login
  const isProtected = ROUTE_ROLE_PREFIXES.some((r) =>
    pathname.startsWith(r.prefix)
  );

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    const role = profile?.role as UserRole | undefined;
    const isActive = profile?.is_active ?? true;

    if (!isActive && pathname !== "/login") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("error", "inactive");
      return NextResponse.redirect(url);
    }

    if (role) {
      // Redirect authenticated users away from /login or / to their role dashboard
      if (pathname === "/login" || pathname === "/") {
        const url = request.nextUrl.clone();
        url.pathname = ROLE_HOME[role];
        return NextResponse.redirect(url);
      }

      // Enforce role prefix matching
      const matchedRule = ROUTE_ROLE_PREFIXES.find((r) =>
        pathname.startsWith(r.prefix)
      );
      if (matchedRule && !matchedRule.roles.includes(role)) {
        const url = request.nextUrl.clone();
        url.pathname = ROLE_HOME[role];
        return NextResponse.redirect(url);
      }
    }
  } else if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
