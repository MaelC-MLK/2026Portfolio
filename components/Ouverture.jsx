import Link from "next/link";
import s from "./film.module.css";

export default function Ouverture() {
  return (
    <section className={s.ouverture} aria-labelledby="titre-ouverture">
      <div className={s.etoiles} aria-hidden="true" />
      <div className={s.cadre} aria-hidden="true" />
      <div className={s.ouvertureContenu}>
        <p className="scene">SC. 01 / PRISE 1</p>
        <h1 id="titre-ouverture" className={s.ouvertureTitre}>Maël, le film</h1>
        <span className={s.ouvertureTrait} aria-hidden="true" />
        <p className={s.ouvertureSousTitre}>Développeur web JR &amp; Technicien informatique </p>
        <p className={s.ouvertureActions}>
          <Link href="/projets" className="bouton">Voir la filmographie</Link>
          <a href="#contact" className="bouton bouton--ligne">Me contacter</a>
        </p>
      </div>
      <a href="#contact" className={s.passer}>Passer le générique</a>
    </section>
  );
}
