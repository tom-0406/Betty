import { useState } from "react";
import {
  redirect,
  Outlet,
  NavLink,
  type LoaderFunctionArgs,
} from "react-router";
import { createClient } from "~/lib/supabase/server";
// 🚀 Added Trophy to the Lucide icon imports
import { Menu, Home, Ticket, Landmark, PlusCircle, LogOut, Trophy } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/drawer";

// Global Auth Check for all inner views
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { supabase } = createClient(request);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return redirect("/login");
  }
  return null;
};

export default function AppLayout() {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { to: "/", label: "Dashboard", icon: Home, end: true },
    { to: "/my-bets", label: "My Bets", icon: Ticket },
    { to: "/my-wagers", label: "My Wagers", icon: Landmark },
    { to: "/leaderboard", label: "Leaderboard", icon: Trophy }, // 🚀 Injected Leaderboard tab right here
    { to: "/create-bet", label: "Create Bet", icon: PlusCircle },
  ];

  return (
    <div className="relative min-h-screen bg-background text-foreground select-none">
      {/* Scrollable View Panel */}
      <main className="p-4 pb-24">
        <Outlet />
      </main>

      {/* Persistent Bottom-Up Mobile Navigation System */}
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        {/* Floating Trigger Anchor Button - Fixed Bottom Left */}
        <DrawerTrigger asChild>
          <Button
            size="icon"
            className="fixed bottom-6 left-6 h-14 w-14 rounded-full shadow-xl z-50 bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-transform"
          >
            <Menu className="h-6 w-6 stroke-[2.5]" />
            <span className="sr-only">Open navigation</span>
          </Button>
        </DrawerTrigger>

        {/* The Drawer Content Panel Sheet */}
        <DrawerContent className="max-w-md mx-auto rounded-t-[24px]">
          <div className="mx-auto w-full max-w-sm p-5 pb-8">
            <DrawerHeader className="text-left px-1 mb-4">
              <DrawerTitle className="text-5xl font-black tracking-wide text-primary">
                BETTY
              </DrawerTitle>
            </DrawerHeader>

            {/* Tap Navigation Stack */}
            <nav className="flex flex-col gap-2">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    prefetch="intent"
                    onClick={() => setIsOpen(false)} // Closes the drawer immediately upon layout transition
                    className={({ isActive }) =>
                      `flex items-center gap-4 px-4 py-3.5 rounded-xl text-base font-semibold transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`
                    }
                  >
                    <Icon className="h-5 w-5 stroke-[2.25]" />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}

              {/* Explicit Separator Line */}
              <div className="h-px bg-border my-2" />

              {/* Logout Action Handler */}
              <a
                href="/logout"
                className="flex items-center gap-4 px-4 py-3.5 rounded-xl text-base font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
              >
                <LogOut className="h-5 w-5 stroke-[2.25]" />
                <span>Sign Out Account</span>
              </a>
            </nav>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}