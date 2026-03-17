import { auth } from "@Create-and-manager-content-system/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function PostManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return <>{children}</>;
}
