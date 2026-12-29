import { session } from "@/api/session";
import { redirect } from "next/navigation";
import Workspace from "@/components/Workspace";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await session();
  if (!admin) redirect("/login");
  return <Workspace admin={admin}>{children}</Workspace>;
}
