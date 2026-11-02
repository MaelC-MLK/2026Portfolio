import Link from "next/link";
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
    </header>
  );
}
