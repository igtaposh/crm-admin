import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch } from "react-redux";
import { useAppSelector } from "@/redux/hooks";
import { mobile } from "@/redux/slices/navigationSlice";
import { links } from "@/constraints/navigation";
import { ShieldCheck } from "lucide-react";
import Brand from "./Brand";
export default function Sidenav() {
  const { collapsed, mobile: open } = useAppSelector((s) => s.navigation),
    dispatch = useDispatch(),
    path = usePathname();
  const small = collapsed && !open;
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => dispatch(mobile(false))}
          className="fixed inset-0 z-30 bg-black/45 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col overflow-y-auto bg-sidebar text-sidebar-text transition-[width,translate,visibility] duration-200 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full invisible lg:visible"} ${small ? "w-[72px]" : "w-[248px]"}`}
      >
        <div className="flex h-[86px] shrink-0 items-center gap-3 overflow-hidden border-b border-white/10 px-4 whitespace-nowrap">
          <Brand />
          {!small && (
            <div className="font-semibold tracking-tight text-white">
              CRM Control Center
              <p className="mt-1 text-xs font-normal text-slate-400">
                Super Administrator
              </p>
            </div>
          )}
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {links.map(({ title, section, href, icon: Icon }) => (
            <div key={href}>
              {section && (
                <p className="px-3 pt-8 pb-3 text-[10px] font-bold tracking-wider whitespace-nowrap text-slate-400 uppercase">
                  {small ? "" : section}
                </p>
              )}
              <Link
                title={title}
                aria-label={title}
                onClick={() => dispatch(mobile(false))}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-3 font-medium transition-colors ${path.startsWith(href) ? "bg-sidebar-active text-white" : "hover:bg-white/10"}`}
              >
                <Icon size={19} />
                {!small && title}
              </Link>
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-3 border-t border-white/10 px-6 py-6 text-xs whitespace-nowrap text-slate-300">
          <ShieldCheck className="text-teal-300" size={19} />
          {!small && "Platform administration"}
        </div>
      </aside>
    </>
  );
}
