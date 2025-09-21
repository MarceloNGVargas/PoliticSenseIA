
import { withAuth } from "next-auth/middleware"

export default withAuth(
  function middleware(req) {
    // Middleware logic here if needed
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // If accessing dashboard routes, require authentication
        if (req.nextUrl.pathname.startsWith("/dashboard")) {
          return !!token
        }
        // If accessing admin routes, require POLITICO or AVALIADOR role
        if (req.nextUrl.pathname.startsWith("/admin")) {
          return token?.userType === "POLITICO" || token?.userType === "AVALIADOR"
        }
        return true
      },
    },
  }
)

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"]
}
