import { Mail, MapPin, Download, Github, Linkedin, Briefcase } from "lucide-react";
import config from "@/config";
import FormulaireContact from "./FormulaireContact";
import Reveal from "./Reveal";
import s from "./film.module.css";

const reseaux = [
  ["GitHub", config.reseaux.github, Github],
  ["LinkedIn", config.reseaux.linkedin, Linkedin],
  ["Malt", config.reseaux.malt, Briefcase],
];

export default function Generique() {
  return (
    <section id="contact" className="section" aria-labelledby="titre-contact">
      <Reveal>
        <p className="scene">SC. 06 / DERNIÈRE PRISE</p>
        <h2 id="titre-contact">Générique de fin</h2>
        <div className={s.generique}>
          <div className={s.coordonnees}>
            {config.disponibilite.actif && (
              <p className={s.dispo}>
                <span className={s.dispoPoint} aria-hidden="true" />
                <span><strong>Disponible</strong><br />{config.disponibilite.poste}</span>
              </p>
            )}
            <p className={s.ligneIcone}>
              <Mail size={20} strokeWidth={1.5} aria-hidden="true" />
              <a href={`mailto:${config.email}`}>M'écrire par email</a>
            </p>
            <p className={s.ligneIcone}>
              <MapPin size={20} strokeWidth={1.5} aria-hidden="true" />
              {config.localisation}
            </p>
            <ul className={s.reseaux}>
              {reseaux.map(([nom, url, Icone]) => (
                <li key={nom}>
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={nom} title={nom}>
                    <Icone size={20} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <a href={config.cv} className="bouton" download>
              <Download size={16} strokeWidth={1.5} aria-hidden="true" /> Télécharger le CV
            </a>
          </div>
          <FormulaireContact endpoint={config.formspree} email={config.email} />
        </div>
        <p className={s.carteFin} aria-hidden="true">Fin</p>
        <p className={`mono ${s.fin}`}>© {new Date().getFullYear()} {config.nom}</p>
      </Reveal>
    </section>
  );
}
