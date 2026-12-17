"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard } from "lucide-react";
import s from "./film.module.css";

const liens = [
  ["/#synopsis", "Synopsis"],
  ["/#casting", "Casting"],
  ["/#chronologie", "Chronologie"],
  ["/projets", "Filmographie"],
  ["/bonus", "Bonus"],
  ["/#contact", "Contact"],
];

export default function Nav() {
  // La version immersive a son propre HUD
  if (usePathname() === "/immersif") return null;
  return (
    <header className={s.nav}>
      <Link href="/" className={s.navMarque} aria-label="Maël Cheron, accueil">MC</Link>
      <nav aria-label="Navigation principale">
        <ul className={s.navListe}>
          {liens.map(([href, label], i) => (
            <li key={href} style={{ "--i": i }}><Link href={href}>{label}</Link></li>
          ))}
        </ul>
      </nav>
      <Link href="/immersif" className={s.navImmersif}>
        <Clapperboard size={16} strokeWidth={1.5} aria-hidden="true" />
        Immersif
      </Link>
    </header>
  );
}
