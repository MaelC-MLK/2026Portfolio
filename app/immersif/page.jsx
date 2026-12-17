import Immersif from "@/components/immersif/Immersif";
import projets from "@/data/projets.json";

export const metadata = {
  title: "Version immersive",
  description: "Le portfolio de Maël Cheron en version immersive : une pellicule en 3D qui se déroule autour du visiteur.",
  alternates: { canonical: "/immersif" },
};

export default function PageImmersive() {
  const tries = [...projets].sort((a, b) => b.annee.localeCompare(a.annee));
  return <Immersif projets={tries} />;
}
