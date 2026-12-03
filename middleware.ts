import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * 1. /api routes (handled directly by API route handlers)
     * 2. /_next (Next.js internals, static files, image optimizer)
     * 3. Static files: favicon.ico, robots.txt, sitemap.xml, or files with extensions
     */
    "/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.[\\w]+$).*)",
    "/admin/:path*",
  ],
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Determine normalized hostname
  const hostHeader =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    req.nextUrl.host ||
    "";
  const hostname = hostHeader.split(":")[0].toLowerCase();

  const isPromoSubdomain =
    hostname === "promo.optikiseeyou.com" ||
    hostname.startsWith("promo.") ||
    hostname === "promo.localhost";

  const isAdminSubdomain =
    hostname === "admin.optikiseeyou.com" ||
    hostname.startsWith("admin.") ||
    hostname === "admin.localhost";

  // 2. Handle Admin Subdomain (admin.optikiseeyou.com)
  if (isAdminSubdomain) {
    // Pass through internal Next.js assets
    if (pathname.startsWith("/_next")) {
      return NextResponse.next();
    }

    const sessionToken = req.cookies.get("isy_admin_session")?.value;
    const isLoginPath =
      pathname === "/login" ||
      pathname === "/admin/login" ||
      pathname.startsWith("/admin/login/");

    // Check Authentication
    if (!isLoginPath && (!sessionToken || sessionToken.trim() === "")) {
      const loginUrl = new URL(
        pathname.startsWith("/admin") ? "/admin/login" : "/login",
        req.url
      );
      loginUrl.searchParams.set("notice", "unauthorized");
      const redirectRes = NextResponse.redirect(loginUrl);
      redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return redirectRes;
    }

    // Determine target rewrite for App Router /admin hierarchy
    let res: NextResponse;

    if (pathname === "/") {
      // admin.optikiseeyou.com/ -> internal rewrite to /admin
      res = NextResponse.rewrite(new URL("/admin", req.url));
    } else if (pathname === "/login") {
      // admin.optikiseeyou.com/login -> rewrite to /admin/login
      res = NextResponse.rewrite(new URL("/admin/login", req.url));
    } else if (!pathname.startsWith("/admin")) {
      // admin.optikiseeyou.com/analytics -> rewrite to /admin/analytics
      res = NextResponse.rewrite(new URL(`/admin${pathname}`, req.url));
    } else {
      res = NextResponse.next();
    }

    // Attach Hardened Security Headers to ALL Admin Subdomain Responses
    res.headers.set("X-Frame-Options", "DENY");
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
    res.headers.set("Permissions-Policy", "camera=(self), microphone=(), geolocation=()");
    return res;
  }

  // 3. Handle Promo Subdomain
  if (isPromoSubdomain) {
    // Disallow admin on promo subdomain; safely redirect to admin subdomain
    if (pathname.startsWith("/admin")) {
      const adminTarget =
        hostname === "promo.optikiseeyou.com"
          ? "https://admin.optikiseeyou.com"
          : `http://${hostname.replace(/^promo\./, "admin.") || "admin.localhost"}:3000`;
      return NextResponse.redirect(new URL(pathname, adminTarget));
    }

    // Pass through APIs and Next.js internals
    if (pathname.startsWith("/api") || pathname.startsWith("/_next")) {
      return NextResponse.next();
    }

    // Clean URL normalization on promo subdomain
    if (pathname === "/promo") {
      return NextResponse.redirect(new URL("/", req.url), 307);
    }
    if (pathname.startsWith("/promo/")) {
      const cleanSlug = pathname.replace(/^\/promo\//, "");
      return NextResponse.redirect(new URL(`/${cleanSlug}`, req.url), 307);
    }

    // Internal rewrites to Next.js /promo page handler
    if (pathname === "/") {
      return NextResponse.rewrite(new URL("/promo", req.url));
    }

    if (pathname !== "/promo" && !pathname.startsWith("/promo/")) {
      return NextResponse.rewrite(new URL(`/promo${pathname}`, req.url));
    }

    return NextResponse.next();
  }

  // 4. Handle Main Domain: Redirect promo visits to dedicated promo subdomain
  if (!isPromoSubdomain && (pathname === "/promo" || pathname.startsWith("/promo/"))) {
    const isMainProduction =
      hostname === "optikiseeyou.com" ||
      hostname === "www.optikiseeyou.com";

    if (isMainProduction) {
      const slug = pathname.replace(/^\/promo\/?/, "");
      const targetUrl = slug
        ? `https://promo.optikiseeyou.com/${slug}`
        : "https://promo.optikiseeyou.com";
      return NextResponse.redirect(targetUrl, 307);
    }
  }

  const isLocalhost =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".localhost");

  // 4.5. Temporary Marketplace Takedown: allow on localhost for local preview/dev, return 404 in production
  if (!isLocalhost && (pathname === "/marketplace" || pathname.startsWith("/marketplace/"))) {
    return NextResponse.rewrite(new URL("/_not-found", req.url), { status: 404 });
  }

  // 5. Handle Main Domain: Admin Route Handling
  if (pathname.startsWith("/admin")) {
    const isMainProduction =
      hostname === "optikiseeyou.com" ||
      hostname === "www.optikiseeyou.com";

    // Optional maximum stealth: return 404 on main domain /admin so outsiders cannot probe or discover admin URL
    if (isMainProduction && process.env.BLOCK_MAIN_DOMAIN_ADMIN === "true") {
      return NextResponse.rewrite(new URL("/_not-found", req.url), { status: 404 });
    }

    // If explicit subdomain enforcement is enabled in production, redirect /admin to admin.optikiseeyou.com
    if (isMainProduction && process.env.ENFORCE_ADMIN_SUBDOMAIN === "true") {
      const targetPath = pathname.replace(/^\/admin/, "") || "/";
      return NextResponse.redirect(new URL(targetPath, "https://admin.optikiseeyou.com"), 307);
    }

    // Allow login route
    if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
      return NextResponse.next();
    }

    // Check admin session cookie
    const sessionToken = req.cookies.get("isy_admin_session")?.value;

    if (!sessionToken || sessionToken.trim() === "") {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("notice", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }

    // Session exists -> attach security headers
    const response = NextResponse.next();
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  return NextResponse.next();
}
