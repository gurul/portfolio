import Orbit from "./Orbit";
import Ask from "./Ask";
import s from "./hero.module.css";

export default function Hero() {
  return (
    <section className={s.hero}>
      <div className={s.intro}>
        <h1>
          I&rsquo;m Guru. I build at the intersection of AI, memory, human experience, and the physical world.
        </h1>
        <Ask />
      </div>
      <Orbit />
    </section>
  );
}
