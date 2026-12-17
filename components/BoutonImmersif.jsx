"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard } from "lucide-react";
import s from "./film.module.css";

// Bouton flottant vers la version immersive, masqué sur la version immersive elle même
export default function BoutonImmersif() {
  if (usePathname() === "/immersif") return null;
  return (
    <Link href="/immersif" className={s.flottant}>
      <Clapperboard size={18} strokeWidth={1.5} aria-hidden="true" />
      <span>Mode immersif</span>
    </Link>
  );
}
