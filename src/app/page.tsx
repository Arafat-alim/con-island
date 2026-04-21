import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";

export default async function Home() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  const user = {
    name: session.user.name,
    email: session.user.email,
    role: (session.user as { role?: string }).role ?? "viewer",
  };

  return <AppShell user={user} />;
}
