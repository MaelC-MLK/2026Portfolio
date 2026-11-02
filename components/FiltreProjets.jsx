"use client";

import { useState } from "react";
import CarteProjet from "./CarteProjet";
import s from "./film.module.css";

export default function FiltreProjets({ projets }) {
  const [filtre, setFiltre] = useState(null);
  const technos = [...new Set(projets.flatMap((p) => p.stack))].sort();
  const liste = filtre ? projets.filter((p) => p.stack.includes(filtre)) : projets;

  return (
    <>
      <div className={s.filtres} role="group" aria-label="Filtrer par technologie">
        {[null, ...technos].map((t) => (
          <button
            key={t ?? "tout"}
            type="button"
            className={s.filtre}
            aria-pressed={filtre === t}
            onClick={() => setFiltre(t)}
          >
            {t ?? "Tout"}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{liste.length} projet{liste.length > 1 ? "s" : ""} affiché{liste.length > 1 ? "s" : ""}</p>
      <div className={s.grille}>
        {liste.map((p) => <CarteProjet key={p.titre} projet={p} />)}
      </div>
    </>
  );
}
