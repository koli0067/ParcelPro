
import Link from "next/link";

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">

        <Link href="/" className="text-2xl font-extrabold tracking-tight text-[#172B4D]">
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

        <div className="flex items-center gap-5">
          <Link
            href="/login"
            className="hidden text-sm font-semibold text-[#172B4D] transition-colors hover:text-[#0F766E] sm:block"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#115E59] hover:shadow-md"
          >
            Get Started
          </Link>
        </div>

      </nav>
    </header>
  );
};

export default Navbar;
