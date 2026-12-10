import { ExternalLink, Github } from "lucide-react";
import s from "./film.module.css";

export default function CarteProjet({ projet: p }) {
  return (
    <article className={s.affiche}>
      {p.image && <img src={p.image} alt="" loading="lazy" className={s.afficheImage} />}
      {p.statut && <p className={`mono ${s.statut}`}>{p.statut}</p>}
      <p className="scene">Maël Cheron présente</p>
      <h3 className={s.afficheTitre}>{p.titre}</h3>
      <p className={`mono ${s.afficheAnnee}`}>{p.annee}</p>
      <p className={s.afficheResume}>{p.resume}</p>
      <dl className={s.credits}>
        <dt>Rôle</dt>
        <dd>{p.role}</dd>
        <dt>Stack</dt>
        <dd>{p.stack.join(", ")}</dd>
      </dl>
      {(p.lien || p.github) && (
        <p className={s.afficheLiens}>
          {p.lien && (
            <a href={p.lien} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" /> Voir le projet
            </a>
          )}
          {p.github && (
            <a href={p.github} target="_blank" rel="noopener noreferrer">
              <Github size={16} strokeWidth={1.5} aria-hidden="true" /> Code source
            </a>
          )}
        </p>
      )}
    </article>
  );
}
