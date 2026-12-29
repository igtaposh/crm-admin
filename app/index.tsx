import { redirect } from "next/navigation";
import { session } from "@/api/session";
export default async function Home() {
  redirect((await session()) ? "/dashboard" : "/login");
}
