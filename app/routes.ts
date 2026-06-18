// app/routes.ts
import { type RouteConfig, index, layout, route } from "@react-router/dev/routes"

export default [
  // 1. Wrap all main interactive pages inside the layout
  layout("routes/app-layout.tsx", [
    index("routes/dashboard.tsx"),
    route("my-bets", "routes/my-bets.tsx"),
    route("my-wagers", "routes/my-wagers.tsx"),
    route("create-bet", "routes/create-bet.tsx"),
    route("leaderboard", "routes/leaderboard.tsx"),
  ]),

  // 2. Auth routes sit independently without the navigation button
  route("login", "routes/login.tsx"),
  route("sign-up", "routes/sign-up.tsx"),
  route("auth/error", "routes/auth.error.tsx"),
  route("logout", "routes/logout.tsx"),
] satisfies RouteConfig