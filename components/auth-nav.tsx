import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/sign-out-button";

export async function AuthNav() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    return (
      <>
        <Link
          href="/profile"
          className="px-3 py-1.5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors rounded-md hover:bg-neutral-50"
        >
          profile
        </Link>
        <SignOutButton />
      </>
    );
  }

  return (
    <></>
    // <Link
    //   href="/auth/login"
    //   className="px-3 py-1.5 text-sm text-neutral-600 hover:text-neutral-900 transition-colors rounded-md hover:bg-neutral-50"
    // >
    //   sign in
    // </Link>
  );
}
