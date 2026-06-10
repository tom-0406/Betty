// app/routes/home.tsx
import { redirect, type LoaderFunctionArgs } from "react-router";
import { createClient } from "~/lib/supabase/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { supabase } = createClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If logged in, send them straight to the protected dashboard
  if (user) {
    return redirect("/dashboard");
  }

  // If NOT logged in, send them to the login screen
  return redirect("/login");
};

export default function Home() {
  return null; // This never renders because the loader always redirects
}
