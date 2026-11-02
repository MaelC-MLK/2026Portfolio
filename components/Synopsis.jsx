import Reveal from "./Reveal";
import s from "./film.module.css";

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
            Côté code, j'ai pu toucher à un peu tous les domaines, que cela soit du front-end au back-end via de nombreux projets durant mes études, mes expériences professionnelles et personnels. Je travaille en autonomie, avec méthode. L'IA reconstruit le métier de développeur web, mais je reste convaincu que la créativité et la logique humaine sont irremplaçables. Le développeur devient juste un Architecte.
          </p>
          <p>
            Ma force est aussi mes compétences en support technique via la maintenance et l'administration de parc informatique. J'ai pu acquérir de l'expérience dans ce domaine via mes expériences professionnelles et mes projets personnels. J'aime expliquer les choses clairement, pour qu'un problème
            réglé ne revienne pas.
          </p>
          <p>
            Hors écran, je regarde beaucoup de films et de séries, grand passioné d'histoire, mais aussi des nouvelles technologies et des jeux vidéos. Capable je l'espère de vous faire aimer chacune de mes passions dans une discussion, je suis curieux de tout et j'aime apprendre de nouvelles choses.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
