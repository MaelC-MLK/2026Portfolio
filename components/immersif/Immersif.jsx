"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, Github, Mail, Ticket } from "lucide-react";
import { roles } from "../Casting";
import { etapes } from "../Chronologie";
import config from "@/config";
import { telechargerTicket } from "./ticket";
import s from "./immersif.module.css";

// Gamification : bobines cachées, succès, mot de passe, ticket. Progression gardée dans le navigateur.
const CLE = "mc-seance";
const CODE = "ACTION";
const SUCCES = {
  presse: ["Pressé", "Vous avez passé l'amorce"],
  projectionniste: ["Projectionniste", "Vous avez changé de scène par le rail"],
  cinephile: ["Cinéphile", "Vous avez vu les six scènes"],
  archiviste: ["Archiviste", "Vous avez retrouvé les six bobines"],
  initie: ["Initié", "Vous connaissez le mot de passe du plateau"],
};
const ANECDOTES = [
  "Ce portfolio est codé à la main : Next.js, three.js et du canvas, sans bibliothèque d'animation ni image générée.",
  "Nom de code de Hooklip : clipforge, le nom de son dépôt GitHub.",
  "Les cartes de Lucarne TCG sont générées à partir de Wikidata et Wikipédia.",
  "Le mot de passe du plateau : tapez ACTION au clavier, ou utilisez le bouton ci dessous.",
];

const chapitres = [
  { id: "ouverture", numero: "01", titre: "Maël, le film", ligne: "Un film en six scènes" },
  { id: "synopsis", numero: "02", titre: "Synopsis", ligne: "Le personnage" },
  { id: "casting", numero: "03", titre: "Casting", ligne: "Les rôles qu'il sait tenir" },
  { id: "chronologie", numero: "04", titre: "Chronologie", ligne: "2022 à 2025" },
  { id: "filmographie", numero: "05", titre: "Filmographie", ligne: "Les projets à l'affiche" },
  { id: "generique", numero: "06", titre: "Générique", ligne: "Fin, ou suite au prochain épisode" },
];

const DUREE = 108; // durée fictive du film en secondes, pour le timecode
const deux = (n) => String(Math.floor(n)).padStart(2, "0");

// Contenu de la pellicule : une amorce, puis chaque chapitre suivi de quatre plans qui racontent la suite
function construireBobine(projets) {
  const rempli = (liste) => [...liste, ...Array(4).fill({ type: "intertitre", kicker: "Prochainement", titre: "En tournage" })].slice(0, 4);
  const apres = [
    [
      { type: "intertitre", kicker: "Une production", titre: "Maël présente", sous: "Un film en six scènes" },
      { type: "intertitre", kicker: "Dans le rôle principal", titre: "Développeur web JR", sous: "Next.js, React, PHP, Python" },
      { type: "intertitre", kicker: "Et aussi", titre: "Technicien informatique", sous: "Support, parc, utilisateurs" },
      { type: "intertitre", kicker: "Tourné à", titre: config.localisation.replace(", France", ""), sous: "France" },
    ],
    [
      { type: "replique", texte: "Le développeur devient un architecte.", auteur: "Maël" },
      { type: "intertitre", kicker: "Côté code", titre: "De l'interface au serveur", sous: "Études, entreprise, projets personnels" },
      { type: "intertitre", kicker: "Côté support", titre: "Un problème réglé ne revient pas", sous: "Maintenance et parc informatique" },
      { type: "intertitre", kicker: "Hors écran", titre: "Films, séries, histoire, jeux vidéo", sous: "Curieux de tout" },
    ],
    rempli(roles.filter((r) => r.nom !== "Organisation").map((r) => ({ type: "role", nom: r.nom, outils: r.outils }))),
    rempli(etapes.map((e, index) => ({ ...e, index, genre: e.type, type: "archive" }))),
    rempli(projets.map((p) => ({ ...p, type: "affiche" }))),
    [
      { type: "fin", titre: "Fin", sous: "Merci d'avoir regardé" },
      { type: "intertitre", kicker: "Pour la suite", titre: "Écrivez moi", sous: "Par email ou par formulaire" },
      { type: "intertitre", kicker: "Retrouvez moi", titre: "GitHub, LinkedIn, Malt", sous: "MaelC-MLK" },
      { type: "fin", titre: "Suite", sous: "au prochain épisode" },
    ],
  ];
  const amorce = [8, 6, 4, 2].map((n, i) => ({ type: "amorce", texte: String(n), part: (i + 1) / 4 }));
  return [...amorce, ...chapitres.flatMap((c, i) => [{ ...c, type: "chapitre" }, ...apres[i]])];
}

function Amorce({ surFin, surPasser }) {
  const [compte, setCompte] = useState(3);
  useEffect(() => {
    if (compte === 0) {
      const t = setTimeout(surFin, 450);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setCompte((c) => c - 1), 800);
    return () => clearTimeout(t);
  }, [compte, surFin]);

  return (
    <div className={`${s.amorce} ${compte === 0 ? s.amorceFin : ""}`} aria-label="Amorce du film">
      <div className={s.cercle} aria-hidden="true">
        <span className={s.balayage} key={compte} />
        <span className={s.chiffre}>{compte || 1}</span>
      </div>
      <button type="button" className={`bouton bouton--ligne ${s.passer}`} onClick={() => { surPasser(); surFin(); }}>
        Passer l'amorce
      </button>
    </div>
  );
}

export default function Immersif({ projets }) {
  const toile = useRef(null);
  const sections = useRef([]);
  const tc = useRef(null);
  const barre = useRef(null);
  const [actif, setActif] = useState(0);
  const [anime, setAnime] = useState(false);
  const [vus, setVus] = useState(() => new Set([0]));
  const [amorce, setAmorce] = useState(true);
  const [sansGl, setSansGl] = useState(false);
  const finAmorce = useCallback(() => setAmorce(false), []);
  const salleRef = useRef(null);
  const cibles = useRef([]);
  const debut = useRef(0);
  const [prog, setProg] = useState({ bobines: [], succes: [] });
  const [annonces, setAnnonces] = useState([]);
  const [clap, setClap] = useState(false);
  const [secondes, setSecondes] = useState(0);

  const annoncer = useCallback((titre, texte) => {
    const id = Math.random();
    setAnnonces((a) => [...a, { id, titre, texte }]);
    setTimeout(() => setAnnonces((a) => a.filter((x) => x.id !== id)), 4000);
  }, []);

  // Référence à jour de la progression, pour décider hors des mises à jour d'état
  const progRef = useRef(prog);
  progRef.current = prog;

  const debloquer = useCallback(
    (cle) => {
      if (progRef.current.succes.includes(cle)) return;
      progRef.current = { ...progRef.current, succes: [...progRef.current.succes, cle] };
      setProg(progRef.current);
      annoncer(`Succès débloqué : ${SUCCES[cle][0]}`, SUCCES[cle][1]);
    },
    [annoncer],
  );

  const ramasser = (id) => {
    salleRef.current?.ramasser(id);
    if (progRef.current.bobines.includes(id)) return;
    progRef.current = { ...progRef.current, bobines: [...progRef.current.bobines, id] };
    setProg(progRef.current);
    const n = progRef.current.bobines.length;
    const reste = chapitres.length - n;
    annoncer(
      `Bobine trouvée : ${n}/6`,
      reste === 0 ? "Le director's cut est débloqué au générique" : `Encore ${reste} ${reste > 1 ? "cachées" : "cachée"} dans la pellicule`,
    );
  };

  const action = useCallback(() => {
    salleRef.current?.action();
    setClap(true);
    setTimeout(() => setClap(false), 1300);
    debloquer("initie");
  }, [debloquer]);

  // Sauvegarde de la progression
  useEffect(() => {
    if (debut.current) localStorage.setItem(CLE, JSON.stringify(prog));
  }, [prog]);
  useEffect(() => {
    if (vus.size === chapitres.length) debloquer("cinephile");
  }, [vus, debloquer]);
  useEffect(() => {
    if (prog.bobines.length === chapitres.length) debloquer("archiviste");
  }, [prog.bobines.length, debloquer]);
  // Chronomètre de séance, seulement quand le ticket est à l'écran
  useEffect(() => {
    if (actif !== chapitres.length - 1) return;
    const maj = () => setSecondes(Math.round((Date.now() - debut.current) / 1000));
    maj();
    const t = setInterval(maj, 1000);
    return () => clearInterval(t);
  }, [actif]);
  // Mot de passe tapé au clavier
  useEffect(() => {
    let tampon = "";
    const touche = (e) => {
      if (e.key.length !== 1) return;
      tampon = (tampon + e.key.toUpperCase()).slice(-CODE.length);
      if (tampon === CODE) action();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [action]);

  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduit) setAmorce(false);
    setAnime(!reduit);

    let salle = null;
    let fini = false;
    debut.current = Date.now();
    let sauve = { bobines: [], succes: [] };
    try {
      sauve = { ...sauve, ...JSON.parse(localStorage.getItem(CLE) || "{}") };
    } catch {}
    setProg(sauve);

    const maj = () => {
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const y = window.scrollY;
      const centres = sections.current.map((el) => {
        const r = el.getBoundingClientRect();
        return Math.min(max, Math.max(0, r.top + y + r.height / 2 - vh / 2));
      });
      let c = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        if (y >= centres[i]) {
          const ecart = centres[i + 1] - centres[i];
          c = i + (ecart > 0 ? Math.min(1, (y - centres[i]) / ecart) : 1);
        }
      }
      // Épilogue : au delà du générique, le défilement restant fait défiler les dernières images puis le plan final
      const dernierCentre = centres[centres.length - 1];
      if (y > dernierCentre && max > dernierCentre) c = centres.length - 1 + (1.2 * (y - dernierCentre)) / (max - dernierCentre);
      salle?.aller(c);
      setActif(Math.min(Math.round(c), chapitres.length - 1));
      const p = max > 0 ? y / max : 0;
      const sec = p * DUREE;
      if (tc.current) tc.current.textContent = `00:${deux(sec / 60)}:${deux(sec % 60)}:${deux((sec * 24) % 24)}`;
      if (barre.current) barre.current.style.transform = `scaleX(${p})`;
    };

    import("./salle")
      .then((m) => m.creerSalle(toile.current, { bobine: construireBobine(projets), reduit, trouvees: sauve.bobines }))
      .then((x) => {
        if (!x) return setSansGl(true);
        if (fini) return x.detruire();
        salle = x;
        salleRef.current = x;
        cibles.current.forEach((el, i) => x.lier(i, el));
        maj();
      })
      .catch((e) => {
        console.error(e);
        setSansGl(true);
      });

    const io = new IntersectionObserver(
      (entrees) =>
        entrees.forEach((e) => {
          if (e.isIntersecting) setVus((v) => new Set(v).add(Number(e.target.dataset.i)));
        }),
      { rootMargin: "0px 0px -20% 0px" },
    );
    sections.current.forEach((el) => io.observe(el));

    maj();
    window.addEventListener("scroll", maj, { passive: true });
    window.addEventListener("resize", maj);
    return () => {
      fini = true;
      salle?.detruire();
      salleRef.current = null;
      io.disconnect();
      window.removeEventListener("scroll", maj);
      window.removeEventListener("resize", maj);
    };
  }, []);

  const aller = (i, rail = false) => {
    if (rail) debloquer("projectionniste");
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sections.current[i]?.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "center" });
  };

  const panneau = (i, contenu) => (
    <section
      key={chapitres[i].id}
      id={chapitres[i].id}
      data-i={i}
      ref={(el) => (sections.current[i] = el)}
      className={s.chapitre}
      aria-labelledby={`titre-${chapitres[i].id}`}
    >
      <div className={`${s.panneau} ${anime && !vus.has(i) ? s.cache : ""}`}>
        <p className={s.sc}>SC. {chapitres[i].numero}</p>
        {contenu}
      </div>
    </section>
  );

  return (
    <div className={s.salle}>
      <div className={s.secours} aria-hidden="true" />
      <canvas ref={toile} className={s.toile} aria-hidden="true" style={sansGl ? { display: "none" } : undefined} />

      <div className={s.progres} ref={barre} aria-hidden="true" />
      <header className={s.hud}>
        <Link href="/" className={s.retour}>
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>Version classique</span>
        </Link>
        <p className={s.tc} aria-hidden="true">
          <span className={s.rec}>REC</span> <span ref={tc}>00:00:00:00</span>
        </p>
        <div className={s.droite}>
          <p className={s.compteur} title="Bobines dorées retrouvées">
            <span className={s.pastille} aria-hidden="true" /> Bobines {prog.bobines.length}/6
          </p>
          <p className={s.enCours} aria-live="polite">
            SC. {chapitres[actif].numero} {chapitres[actif].id === "ouverture" ? "Ouverture" : chapitres[actif].titre}
          </p>
        </div>
      </header>

      {panneau(
        0,
        <>
          <h1 id="titre-ouverture" className={s.titre}>Maël, le film</h1>
          <p className={s.sous}>{config.disponibilite.poste}</p>
          <p className={s.texte}>
            Version immersive du portfolio : la pellicule tourne autour de vous, chaque scène est une image du film.
          </p>
          <p className={s.indice}>
            Six bobines dorées sont cachées dans la pellicule. Cliquez dessus pour débloquer le director's cut.
          </p>
          <button type="button" className="bouton" onClick={() => aller(1)}>Lancer la projection</button>
          <p className={s.note}>
            Si la projection saccade, activez l'accélération matérielle dans les paramètres de votre navigateur.
          </p>
        </>,
      )}

      {panneau(
        1,
        <>
          <h2 id="titre-synopsis" className={s.h2}>Synopsis</h2>
          <p className={s.texte}>
            Développeur web JR et technicien informatique, diplômé d'un BUT Métiers du Multimédia et de l'Internet.
            De l'interface au serveur, du poste de travail au parc entier, je règle les problèmes pour qu'ils ne
            reviennent pas.
          </p>
          <blockquote className={s.citation}>Le développeur devient un architecte.</blockquote>
          <p className={s.texte}>Hors écran : films, séries, histoire, nouvelles technologies et jeux vidéo.</p>
        </>,
      )}

      {panneau(
        2,
        <>
          <h2 id="titre-casting" className={s.h2}>Casting</h2>
          <ul className={s.liste}>
            {roles.map(({ nom, Icone, outils }) => (
              <li key={nom} className={s.role}>
                <Icone size={20} strokeWidth={1.5} aria-hidden="true" className={s.icone} />
                <div>
                  <h3>{nom}</h3>
                  <p>{outils.join(", ")}</p>
                </div>
              </li>
            ))}
          </ul>
        </>,
      )}

      {panneau(
        3,
        <>
          <h2 id="titre-chronologie" className={s.h2}>Chronologie</h2>
          <ol className={s.liste}>
            {etapes.map((e) => (
              <li key={e.titre} className={s.etape}>
                <p className={s.date}>{e.date}</p>
                <h3>{e.titre}</h3>
                <p>{e.lieu}</p>
              </li>
            ))}
          </ol>
        </>,
      )}

      {panneau(
        4,
        <>
          <h2 id="titre-filmographie" className={s.h2}>Filmographie</h2>
          <ul className={s.liste}>
            {projets.map((p) => (
              <li key={p.titre} className={s.projet}>
                <p className={s.date}>
                  {p.annee}
                  {p.statut && <span className={s.statut}>{p.statut}</span>}
                </p>
                <h3>{p.titre}</h3>
                <p>{p.resume}</p>
                {(p.lien || p.github) && (
                  <p className={s.liens}>
                    {p.lien && (
                      <a href={p.lien} target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={15} strokeWidth={1.5} aria-hidden="true" /> Voir le projet
                      </a>
                    )}
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noopener noreferrer">
                        <Github size={15} strokeWidth={1.5} aria-hidden="true" /> Code source
                      </a>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>,
      )}

      {panneau(
        5,
        <>
          <h2 id="titre-generique" className={s.h2}>Générique</h2>
          {config.disponibilite.actif && (
            <p className={s.texte}>
              <strong>Disponible</strong> : {config.disponibilite.poste}.
            </p>
          )}
          <p className={s.actions}>
            <a href={`mailto:${config.email}`} className="bouton">
              <Mail size={16} strokeWidth={1.5} aria-hidden="true" /> M'écrire
            </a>
            <a href={config.cv} className="bouton bouton--ligne" download>
              <Download size={16} strokeWidth={1.5} aria-hidden="true" /> Télécharger le CV
            </a>
          </p>
          <p className={s.liens}>
            <a href={config.reseaux.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={config.reseaux.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={config.reseaux.malt} target="_blank" rel="noopener noreferrer">Malt</a>
            <Link href="/">Version classique</Link>
          </p>
          <div className={s.ticket} role="group" aria-label="Votre ticket de séance">
            <div className={s.ticketCorps}>
              <p className={s.sc}>Ticket de séance</p>
              <dl className={s.ticketStats}>
                <div><dt>Durée</dt><dd>{deux(secondes / 60)}:{deux(secondes % 60)}</dd></div>
                <div><dt>Scènes</dt><dd>{vus.size}/6</dd></div>
                <div><dt>Bobines</dt><dd>{prog.bobines.length}/6</dd></div>
                <div><dt>Succès</dt><dd>{prog.succes.length}/5</dd></div>
              </dl>
              <p className={s.ticketSucces}>
                {prog.succes.length ? prog.succes.map((c) => SUCCES[c][0]).join(", ") : "Aucun succès, pour l'instant"}
              </p>
            </div>
            <div className={s.ticketTalon} aria-hidden="true">
              <span>Rang</span>
              <strong>{"ABCDEFGHJK"[debut.current % 10]}</strong>
              <span>Place</span>
              <strong>{(debut.current % 24) + 1}</strong>
            </div>
          </div>
          <button
            type="button"
            className="bouton bouton--ligne"
            onClick={() =>
              telechargerTicket({
                duree: `${deux(secondes / 60)}:${deux(secondes % 60)}`,
                scenes: vus.size,
                bobines: prog.bobines.length,
                succes: prog.succes.map((c) => SUCCES[c][0]),
                rang: "ABCDEFGHJK"[debut.current % 10],
                place: (debut.current % 24) + 1,
                domaine: config.domaine.replace("https://", ""),
              })
            }
          >
            <Ticket size={16} strokeWidth={1.5} aria-hidden="true" /> Télécharger mon ticket
          </button>

          {prog.bobines.length === chapitres.length ? (
            <div className={s.dc}>
              <p className={s.sc}>Director's cut</p>
              <ul>
                {ANECDOTES.map((a) => <li key={a}>{a}</li>)}
              </ul>
              <button type="button" className="bouton" onClick={action}>Crier « Action ! »</button>
            </div>
          ) : (
            <p className={s.indice}>
              Director's cut verrouillé : {chapitres.length - prog.bobines.length} bobines dorées restent cachées dans la pellicule.
            </p>
          )}
          <p className={s.fin} aria-hidden="true">Fin</p>
        </>,
      )}

      <div className={s.epilogue} aria-hidden="true" />

      <nav className={s.rail} aria-label="Chapitres">
        {chapitres.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => aller(i, true)}
            aria-current={actif === i ? "true" : undefined}
            aria-label={`Scène ${c.numero}, ${i === 0 ? "Ouverture" : c.titre}`}
          >
            {c.numero}
          </button>
        ))}
      </nav>

      <div className={s.calque}>
        {chapitres.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => (cibles.current[i] = el)}
            type="button"
            className={s.cible}
            aria-label={`Ramasser une bobine dorée`}
            onClick={() => ramasser(i)}
          />
        ))}
      </div>

      <div className={s.annonces} role="status">
        {annonces.map((a) => (
          <p key={a.id} className={s.annonce}>
            <strong>{a.titre}</strong>
            <span>{a.texte}</span>
          </p>
        ))}
      </div>

      {clap && <p className={s.clap} aria-hidden="true">Action !</p>}

      {amorce && <Amorce surFin={finAmorce} surPasser={() => debloquer("presse")} />}
    </div>
  );
}
