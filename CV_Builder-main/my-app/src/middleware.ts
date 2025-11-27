import { NextResponse, NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Ví dụ: nếu vào /me mà chưa đăng nhập
  if (request.nextUrl.pathname === '/me' || request.nextUrl.pathname.startsWith('/admin')) {
    if (!request.cookies.get('token')) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/me', '/admin/:path*'],
}
