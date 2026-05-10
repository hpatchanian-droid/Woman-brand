import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/diary/:path*",
    "/track/:path*",
    "/circle/:path*",
    "/ingredients/:path*",
    "/onboarding/:path*",
    "/api/cycle/:path*",
    "/api/diary/:path*",
    "/api/track/:path*",
    "/api/checklist/:path*",
    "/api/onboarding/:path*",
  ],
};
