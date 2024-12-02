import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

/* middleware.ts */
export const config = {
  matcher: [
    /*
     * 아래와 같이 시작하는 것들을 제외한 모든 경로를 매치합니다:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - share (공유 페이지)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|share).*)",
  ],
};

export async function middleware(request: NextRequest) {
  const supabaseServer = createServerComponentClient({
    cookies,
  });

  const {
    data: { session },
  } = await supabaseServer.auth.getSession();

  const currentPath = request.nextUrl.pathname;

  // 현재 경로가 /login인 경우 리다이렉션 방지
  if (currentPath === "/login") {
    return NextResponse.next();
  }

  // 세션이 없는 경우 /login으로 리다이렉션
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // 세션이 있는 경우 요청을 그대로 진행
  return NextResponse.next();
}
