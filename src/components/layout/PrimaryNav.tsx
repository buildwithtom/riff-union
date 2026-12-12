"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Shell.module.css";

const sections = [
  { href: "/", label: "Songs" },
  { href: "/academy/", label: "Academy" },
  { href: "/pro/", label: "Pro" },
];

export function PrimaryNav() {
  const path = usePathname();
  return (
    <nav aria-label="Primary" className={styles.primaryNav}>
      {sections.map(({ href, label }) => {
        const current = path === href || path + "/" === href;
        const inSongs = href === "/" && path.startsWith("/songs/");
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : inSongs ? "location" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
