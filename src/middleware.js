import { NextResponse } from 'next/server';

// Admin is localhost-only in v1. In any production deployment, /admin* is
// blocked entirely and the visitor is bounced back to the homepage.
//
// Note on status codes: a redirect response carries its own 3xx status by
// definition, so we can't literally return "403" as the top-level response
// status while also redirecting. Per PROJECT.md §7 the requirement is a
// redirect to "/" that signals the block via the response headers — so we
// set an explicit header the redirect target (or logs) can inspect, while
// the HTTP-level redirect itself uses the standard 307.
export function middleware(request) {
  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
  const isProduction = process.env.NODE_ENV === 'production';

  if (isAdminRoute && isProduction) {
    const response = NextResponse.redirect(new URL('/', request.url));
    response.headers.set('x-sprintforge-blocked', '403');
    response.headers.set('x-sprintforge-blocked-reason', 'admin-disabled-in-production');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
