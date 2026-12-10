import projets from "@/data/projets.json";
import Reveal from "./Reveal";
import s from "./film.module.css";

// Chiffres clés façon box office
const chiffres = [
  ["3 ans", "BUT MMI, développement web"],
  ["1 an", "d'alternance en entreprise"],
  [String(projets.length), "projets à l'affiche"],
  ["3", "langues parlées"],
];

export default function Synopsis() {
  return (
    <section id="synopsis" className="section" aria-labelledby="titre-synopsis">
      <Reveal>
        <p className="scene">SC. 02 / PRISE 1</p>
        <h2 id="titre-synopsis">Synopsis</h2>
        <div className={s.synopsis}>
          <p>
            Je suis développeur web JR & technicien informatique, diplômé d'un BUT Métiers du Multimédia et
            de l'Internet après un bac STI2D option SIN.
          </p>
          <p>
            Côté code, j'ai pu toucher un peu à tous les domaines, de l'interface au serveur, via de nombreux projets menés pendant mes études, mes expériences professionnelles et mes projets personnels. Je travaille en autonomie, avec méthode. L'IA transforme le métier de développeur web, mais je reste convaincu que la créativité et la logique humaine sont irremplaçables.
          </p>
          <blockquote className={s.citation}>Le développeur devient un architecte.</blockquote>
          <p>
            Ma force, ce sont aussi mes compétences en support technique : maintenance et administration de parc informatique. J'ai pu acquérir de l'expérience dans ce domaine via mes expériences professionnelles et mes projets personnels. J'aime expliquer les choses clairement, pour qu'un problème
            réglé ne revienne pas.
          </p>
          <p>
            Hors écran, je regarde beaucoup de films et de séries, et je suis passionné d'histoire, de nouvelles technologies et de jeux vidéo. Curieux de tout, j'aime apprendre de nouvelles choses, et j'espère pouvoir vous faire aimer chacune de mes passions le temps d'une discussion.
          </p>
        </div>
        <dl className={s.boxOffice}>
          {chiffres.map(([valeur, label], i) => (
            <div key={label} style={{ "--i": i }}>
              <dt>{label}</dt>
              <dd>{valeur}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
