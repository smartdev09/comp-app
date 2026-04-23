import { redirect } from "next/navigation";

// Sign-up is handled via Google OAuth — redirect to login
export default function Page() {
  redirect("/auth/login");
}
