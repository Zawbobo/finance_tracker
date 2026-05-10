"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/transactions", label: "Transactions" },
  { href: "/budgets", label: "Budgets" },
  { href: "/categories", label: "Categories" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const authPage = pathname === "/login" || pathname === "/register";

  async function logout() {
    await fetch("/api/login", { method: "DELETE" });
    router.push("/login");
  }

  return (
    <header className="topbar">
      <Link className="brand" href="/">
        Finance Tracker
      </Link>
      <nav className="navlinks">
        {!authPage &&
          links.map((link) => (
            <Link className={pathname === link.href ? "active" : ""} href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        {authPage ? (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        ) : (
          <button className="link-button" onClick={logout} type="button">
            Logout
          </button>
        )}
      </nav>
    </header>
  );
}
