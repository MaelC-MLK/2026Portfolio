import projets from "@/data/projets.json";
import FiltreProjets from "@/components/FiltreProjets";
import s from "@/components/film.module.css";

export const metadata = {
  title: "Filmographie",
  description: "Tous les projets de Maël Cheron : développement web, applications internes, refonte d'ERP.",
  alternates: { canonical: "/projets" },
};

export default function PageProjets() {
  const tries = [...projets].sort((a, b) => b.annee.localeCompare(a.annee));
  return (
    <div className="section">
      <p className="scene">Bobine complète</p>
      <h1 className={s.titrePage}>Filmographie</h1>
      <h2 className="sr-only">Les projets</h2>
      {tries.length ? (
        <FiltreProjets projets={tries} />
      ) : (
        <p className={s.carton}>Prochainement en salle</p>
      )}
    </div>
  );
}
