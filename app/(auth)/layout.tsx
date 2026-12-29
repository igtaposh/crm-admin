import { session } from "@/api/session";
import { redirect } from "next/navigation";
import Brand from "@/components/Brand";
import { LockKeyhole } from "lucide-react";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (await session()) redirect("/dashboard");
  return (
    <main className="grid min-h-dvh bg-panel lg:grid-cols-2">
      <section className="relative isolate hidden overflow-hidden bg-[#08192f] p-12 text-white lg:flex lg:flex-col xl:p-16">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_55%_45%,#12465b,transparent_64%),radial-gradient(ellipse_at_0%_100%,#0a3544,transparent_45%)]" />
        <div className="flex items-center gap-3 text-xl font-bold tracking-tight">
          <Brand /> CRM Control Center
        </div>
        <div className="my-auto">
          <img
            src="/control.svg"
            alt=""
            className="mx-auto max-h-[49vh] w-full motion-safe:animate-appear"
          />
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.19em] text-teal-300">
            <span className="h-px w-8 bg-teal-300" />
            Platform Administration
          </p>
          <h2 className="text-4xl font-semibold tracking-tight xl:text-5xl">
            One place to manage
            <br />
            your <span className="text-teal-300">CRM platform.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-300">
            Oversee organizations, review profile changes and manage
            administrator access.
          </p>
        </div>
      </section>
      <section className="grid place-items-center px-6 py-12">
        <div className="w-full max-w-[400px] motion-safe:animate-appear">
          <div className="mb-9 flex items-center gap-3 font-bold lg:hidden">
            <Brand />
            CRM Control Center
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[.16em] text-primary">
            Platform Administration
          </p>
          {children}
          <p className="mt-9 flex items-center justify-center gap-2 border-t border-line pt-6 text-xs text-muted">
            <LockKeyhole size={14} />
            Restricted to authorized super administrators
          </p>
        </div>
      </section>
    </main>
  );
}
