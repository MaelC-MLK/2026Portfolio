import Reveal from "./Reveal";
import s from "./film.module.css";

export const etapes = [
  {
    date: "2022",
    type: "Formation",
    titre: "Bac STI2D, spécialité SIN",
    lieu: "Lycée Albert Claveille, Périgueux",
  },
  {
    date: "2022 à 2025",
    type: "Formation",
    titre: "BUT Métiers du Multimédia et de l'Internet",
    lieu: "IUT du Limousin, Limoges",
    texte: "Parcours développement web et dispositifs interactifs.",
  },
  {
    date: "Avril à mai 2024",
    type: "Stage",
    titre: "Développeur web",
    lieu: "CYL&COM, Périgueux",
    texte: "Sites WordPress, application web interne, intégration de maquettes Figma. React, TypeScript.",
  },
  {
    date: "2024 à 2025",
    type: "Alternance",
    titre: "Technicien informatique et développeur web",
    lieu: "FLEXOCOLOR, Limoges",
    texte:
      "Aide à l'équipe informatique, maintenance de la base de données, bascule de l'ERP de PHP 5 vers PHP 8, refactoring complet de l'application, mise à jour d'un logiciel interne.",
  },
];

export default function Chronologie() {
  return (
    <section id="chronologie" className="section" aria-labelledby="titre-chronologie">
      <Reveal>
        <p className="scene">SC. 04 / PRISE 1</p>
        <h2 id="titre-chronologie">Chronologie</h2>
        <ol className={s.frise}>
          {etapes.map((e, i) => (
            <li key={e.titre} className={s.etape} style={{ "--i": i }}>
              <p className={`mono ${s.etapeDate}`}>{e.date}</p>
              <p className="scene">Archive {String(i + 1).padStart(2, "0")} · {e.type}</p>
              <h3>{e.titre}</h3>
              <p className={s.etapeLieu}>{e.lieu}</p>
              {e.texte && <p className={s.etapeTexte}>{e.texte}</p>}
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
