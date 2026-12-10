import { Monitor, Code, Database, ClipboardList } from "lucide-react";
import Reveal from "./Reveal";
import s from "./film.module.css";

const roles = [
  {
    nom: "Support & parc",
    Icone: Monitor,
    outils: ["Windows", "Microsoft 365", "Teams", "Suite Google", "Postes et périphériques", "Comptes et droits", "Assistance utilisateurs"],
    notions: "Notions : réseaux, sauvegarde, virtualisation, sécurité.",
  },
  {
    nom: "Développement web",
    Icone: Code,
    outils: ["HTML", "CSS", "Tailwind", "WordPress", "JavaScript", "TypeScript", "React", "Next.js", "PHP", "Symfony", "Python", "API REST", "Docker"],
  },
  { nom: "Bases de données", Icone: Database, outils: ["MySQL", "PostgreSQL", "MongoDB", "Redis", "Prisma", "Drizzle"] },
  { nom: "Organisation", Icone: ClipboardList, outils: ["Méthode agile", "Rétroplanning", "Trello", "GitHub", "Discord"] },
];

export default function Casting() {
  return (
    <section id="casting" className="section" aria-labelledby="titre-casting">
      <Reveal>
        <p className="scene">SC. 03 / PRISE 2</p>
        <h2 id="titre-casting">Casting</h2>
        <ul className={s.casting}>
          {roles.map(({ nom, Icone, outils, notions }) => (
            <li key={nom} className={s.role}>
              <Icone size={22} strokeWidth={1.5} aria-hidden="true" className={s.roleIcone} />
              <p className="scene">Dans le rôle de</p>
              <h3>{nom}</h3>
              <ul className={s.outils}>
                {outils.map((o) => <li key={o}>{o}</li>)}
              </ul>
              {notions && <p className={s.notions}>{notions}</p>}
            </li>
          ))}
        </ul>
        <p className={s.secondsRoles}>
          <span className="mono">Outils IA</span> Copilot, Claude, ChatGPT, agents IA.
          <br />
          <span className="mono">Langues</span> Français natif, anglais B2, espagnol A2.
        </p>
      </Reveal>
    </section>
  );
}
