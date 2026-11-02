import Ouverture from "@/components/Ouverture";
import Synopsis from "@/components/Synopsis";
import Casting from "@/components/Casting";
import Chronologie from "@/components/Chronologie";
import Filmographie from "@/components/Filmographie";
import Generique from "@/components/Generique";

export default function Accueil() {
  return (
    <>
      <Ouverture />
      <Synopsis />
      <Casting />
      <Chronologie />
      <Filmographie />
      <Generique />
    </>
  );
}
