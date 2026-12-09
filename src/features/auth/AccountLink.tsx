"use client";
import Link from "next/link";
import { useAccount } from "./use-account";
import styles from "./Auth.module.css";
export function AccountLink() {
  const id = useAccount();
  return (
    <Link href={id ? "/account/" : "/auth/login/"} className={styles.nav}>
      {id ? "Profile" : "Log in"}
    </Link>
  );
}
