import { redirect } from "next/navigation";

// Not applicable with Google OAuth
export default function Page() {
  redirect("/auth/login");
}
