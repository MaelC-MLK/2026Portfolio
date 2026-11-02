import Link from "next/link";
import { ArrowRight } from "lucide-react";
import projets from "@/data/projets.json";
import CarteProjet from "./CarteProjet";
import Reveal from "./Reveal";
import s from "./film.module.css";

export default function Filmographie() {
  const derniers = [...projets].sort((a, b) => b.annee.localeCompare(a.annee)).slice(0, 3);
  return (
    <section id="filmographie" className="section" aria-labelledby="titre-filmographie">
      <Reveal>
        <p className="scene">SC. 05 / PRISE 3</p>
        <h2 id="titre-filmographie">Filmographie</h2>
        {derniers.length ? (
          <div className={s.grille}>
            {derniers.map((p) => <CarteProjet key={p.titre} projet={p} />)}
          </div>
        ) : (
          <p className={s.carton}>Prochainement en salle</p>
        )}
        <p className={s.suite}>
          <Link href="/projets" className="bouton bouton--ligne">
            Voir toute la filmographie <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </p>
      </Reveal>
    </section>
  );
}
