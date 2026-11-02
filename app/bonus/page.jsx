import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import jeux from "@/data/jeux.json";
import s from "@/components/film.module.css";

export const metadata = {
  title: "Bonus",
  description: "Les bonus de Maël Cheron : petits jeux et expériences web.",
  alternates: { canonical: "/bonus" },
};

// Ajouter un jeu = ajouter une entrée { titre, annee, resume, lien, stack } dans data/jeux.json.
export default function PageBonus() {
  return (
    <div className="section">
      <p className="scene">Bonus / Hors champ</p>
      <h1 className={s.titrePage}>Bonus</h1>
      <p className={s.intro}>
        Les coulisses du tournage : petits jeux et expériences, faits pour apprendre et pour le plaisir.
      </p>
      <h2 className="sr-only">Les jeux</h2>
      {jeux.length ? (
        <div className={s.grille}>
          {jeux.map((j) => (
            <article key={j.titre} className={s.affiche}>
              <p className="scene">Bonus</p>
              <h3 className={s.afficheTitre}>{j.titre}</h3>
              <p className={`mono ${s.afficheAnnee}`}>{j.annee}</p>
              <p className={s.afficheResume}>{j.resume}</p>
              {j.stack?.length > 0 && (
                <dl className={s.credits}>
                  <dt>Stack</dt>
                  <dd>{j.stack.join(", ")}</dd>
                </dl>
              )}
              {j.lien && (
                <p className={s.afficheLiens}>
                  <Link href={j.lien}>
                    <Gamepad2 size={16} strokeWidth={1.5} aria-hidden="true" /> Jouer
                  </Link>
                </p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className={s.carton}>Prochainement en salle</p>
      )}
    </div>
  );
}
