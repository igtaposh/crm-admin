import {
  PanelLeft,
  Menu,
  Moon,
  Sun,
  ChevronDown,
  Search,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { useAppSelector } from "@/redux/hooks";
import { collapse, mobile } from "@/redux/slices/navigationSlice";
import { setDark } from "@/redux/slices/themeSlice";
import { links } from "@/constraints/navigation";
import { api, message } from "@/api/base_url";
import Button from "./Button";
import Popup from "./Popup";
import Searchbox from "./Searchbox";
import ErrorMessage from "./Error";
export default function Navbar() {
  const path = usePathname(),
    router = useRouter(),
    dispatch = useDispatch();
  const compact = useAppSelector((s) => s.navigation.collapsed),
    dark = useAppSelector((s) => s.theme.dark),
    email = useAppSelector((s) => s.auth.admin?.email) || "";
  const [menu, setMenu] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const title = links.find((link) => path.startsWith(link.href))?.title;
  async function sign_out() {
    setBusy(true);
    try {
      await api.post("/logout", {});
      location.replace("/login");
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const term = new FormData(e.currentTarget).get("q");
    router.push(`/organizations?q=${encodeURIComponent(String(term || ""))}`);
    setMenu("");
  }
  return (
    <header
      className={`fixed inset-x-0 top-0 z-20 flex h-[72px] items-center gap-3 border-b border-line bg-panel px-4 transition-[left] duration-200 md:px-7 ${compact ? "lg:left-[72px]" : "lg:left-[248px]"}`}
    >
      <button
        type="button"
        aria-label="Toggle sidebar"
        onClick={() => dispatch(collapse(!compact))}
        className="hidden rounded-lg p-2 hover:bg-soft lg:block"
      >
        <PanelLeft size={20} />
      </button>
      <button
        type="button"
        aria-label="Open navigation"
        className="lg:hidden"
        onClick={() => dispatch(mobile(true))}
      >
        <Menu size={21} />
      </button>
      <div className="mr-auto min-w-0">
        <p className="hidden text-[11px] text-muted sm:block">
          Platform / {title}
        </p>
        <h1 className="truncate font-semibold md:text-lg">
          {path.startsWith("/organizations/") ? "Organization details" : title}
        </h1>
      </div>
      <form onSubmit={search} className="hidden w-64 md:flex">
        <Searchbox name="q" placeholder="Search organizations" />
      </form>
      <button
        type="button"
        aria-label="Search"
        className="md:hidden"
        onClick={() => setMenu("search")}
      >
        <Search size={19} />
      </button>
      <button
        type="button"
        aria-label="Switch theme"
        className="rounded-lg p-2 hover:bg-soft"
        onClick={() => dispatch(setDark(!dark))}
      >
        {dark ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <button
        type="button"
        aria-label="Account menu"
        onClick={() => setMenu("profile")}
        className="flex items-center gap-2 border-l border-line pl-3 text-left"
      >
        <span className="grid size-9 place-items-center rounded-full bg-primary/10 font-bold text-primary uppercase">
          {email.slice(0, 2)}
        </span>
        <span className="hidden max-w-44 truncate text-[13px] font-semibold xl:block">
          {email.split("@")[0]}
          <small className="block font-normal text-muted">
            Super Administrator
          </small>
        </span>
        <ChevronDown size={15} />
      </button>
      {menu === "profile" && (
        <>
          <button
            type="button"
            className="fixed inset-0"
            aria-label="Dismiss"
            onClick={() => setMenu("")}
          />
          <div className="absolute top-16 right-4 grid w-60 gap-1 rounded-xl border border-line bg-panel p-3 shadow-lg motion-safe:animate-appear">
            <p className="truncate border-b border-line p-2 text-xs text-muted">
              {email}
            </p>
            {links.slice(3).map((l) => (
              <Link
                className="rounded-lg p-2 hover:bg-soft"
                key={l.href}
                onClick={() => setMenu("")}
                href={l.href}
              >
                {l.title}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setMenu("logout")}
              className="flex items-center gap-2 p-2 text-danger"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </>
      )}
      {menu === "logout" && (
        <Popup close={() => setMenu("")} title="Sign out of all sessions?">
          <p className="mb-5 text-muted">
            This ends all sessions for this super administrator account.
          </p>
          <ErrorMessage text={error} />
          <Button loading={busy} onClick={sign_out}>
            Confirm sign out
          </Button>
        </Popup>
      )}
      {menu === "search" && (
        <Popup close={() => setMenu("")} title="Find an organization">
          <form onSubmit={search} className="flex gap-2">
            <Searchbox name="q" placeholder="Search organizations" />
            <Button>Find</Button>
          </form>
        </Popup>
      )}
    </header>
  );
}
