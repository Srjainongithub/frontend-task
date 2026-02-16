import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  console.log('🔍 Middleware running for:', request.nextUrl.pathname);
  
  // ✅ Check cookies first, then headers
  const token = request.cookies.get('token')?.value || 
                request.headers.get('authorization')?.split(' ')[1];
  
  console.log('🔑 Token found:', token ? 'YES' : 'NO');
  
  const isAuthPage = request.nextUrl.pathname.startsWith('/login') || 
                     request.nextUrl.pathname.startsWith('/register');

  // ✅ If trying to access dashboard without token -> redirect to login
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!token) {
      console.log('⛔ No token, redirecting to login');
      return NextResponse.redirect(new URL('/login', request.url));
    }
    console.log('✅ Token found, allowing dashboard access');
    return NextResponse.next();
  }

  // ✅ If on auth page with token -> redirect to dashboard
  if (isAuthPage && token) {
    console.log('✅ Has token on auth page, redirecting to dashboard');
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
};