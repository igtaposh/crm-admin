import Link from "next/link";
import { usePathname } from "next/navigation";
import { links } from "@/constraints/navigation";
export default function Bottomnav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-line bg-panel py-3 lg:hidden">
      {links.map(({ title, href, icon: Icon }) => (
        <Link
          className={`grid justify-items-center gap-1 text-[10px] transition-colors ${path.startsWith(href) ? "font-bold text-primary" : "text-muted"}`}
          key={href}
          href={href}
        >
          <Icon size={19} />
          {title}
        </Link>
      ))}
    </nav>
  );
}
