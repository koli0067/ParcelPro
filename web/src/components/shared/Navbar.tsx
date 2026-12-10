"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NavbarAuthActions from "./NavbarAuthActions";

const Navbar = () => {
  const pathname = usePathname();

  if (
    pathname?.startsWith("/customer") ||
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/operator")
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight text-[#172B4D]"
        >
          Parcel<span className="text-[#0F766E]">Pro</span>
        </Link>

        <div className="hidden items-center gap-9 md:flex">
          {[
            { name: "Home", href: "/" },
            { name: "Branches", href: "/branches" },
            { name: "Services", href: "/#services" },
            { name: "Track Parcel", href: "/track" },
          ].map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0F766E]"
            >
              {item.name}
            </Link>
          ))}
        </div>

        <NavbarAuthActions />
      </nav>
    </header>
  );
};

export default Navbar;