"use client";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { usePathname } from "next/navigation";
import { useAppSelector } from "@/redux/hooks";
import { signedIn, type Admin } from "@/redux/slices/authSlice";
import { api } from "@/api/base_url";
import Navbar from "./Navbar";
import Sidenav from "./Sidenav";
import Bottomnav from "./Bottomnav";
import Skeleton from "./Skeleton";
export default function Workspace({
  admin,
  children,
}: {
  admin: Admin;
  children: React.ReactNode;
}) {
  const dispatch = useDispatch(),
    path = usePathname();
  const compact = useAppSelector((s) => s.navigation.collapsed),
    current = useAppSelector((s) => s.auth.admin);
  useEffect(() => {
    dispatch(signedIn(admin));
  }, [admin, dispatch]);
  useEffect(() => {
    async function validate() {
      try {
        const res = await api.get("/me");
        if (res.data.data?.type !== "super_admin") location.replace("/login");
        else if (
          res.data.data.id !== admin.id ||
          res.data.data.email !== admin.email
        )
          location.reload();
      } catch {
        location.replace("/");
      }
    }
    window.addEventListener("focus", validate);
    const timer = setInterval(validate, 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", validate);
    };
  }, [admin]);
  if (!current) return <Skeleton />;
  return (
    <>
      <Sidenav />
      <Navbar />
      <main
        key={path}
        className={`h-dvh overflow-y-auto pt-[72px] pb-20 transition-[margin] duration-200 lg:pb-0 ${compact ? "lg:ml-[72px]" : "lg:ml-[248px]"}`}
      >
        <div className="mx-auto max-w-[1600px] space-y-6 p-4 motion-safe:animate-appear md:p-7">
          {children}
        </div>
      </main>
      <Bottomnav />
    </>
  );
}
