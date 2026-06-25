"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/meetings", label: "Meetings" },
  { href: "/members", label: "Members" },
  { href: "/external-members", label: "External members" },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") return null;

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="border-b border-slate-200 bg-white print:hidden">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-slate-900">Club Meeting Manager</span>
          <div className="flex gap-4 text-sm">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={
                  pathname.startsWith(l.href)
                    ? "text-slate-900 font-medium"
                    : "text-slate-500 hover:text-slate-700"
                }
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <button
          onClick={logout}
          className="text-sm text-slate-400 hover:text-slate-600"
        >
          Log out
        </button>
      </div>
    </nav>
  );
}
