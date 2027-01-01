import s from "./hero.module.css";

export default function Hero() {
  return (
    <section className={s.hero}>
      <div className={s.intro}>
        <h1>
          I&rsquo;m Guru. I build at the intersection of AI, memory, human experience, and the physical world.
        </h1>
        <p>AI Engineer at Era.</p>
      </div>
      <figure className={s.photo}>
        <img src="/media/hero/rainbow.webp" alt="A rainbow coming down through dark storm clouds behind a raised white crane, over dry golden grass" width={1170} height={752} fetchPriority="high" />
        <figcaption>off the highway, somewhere heading south</figcaption>
      </figure>
    </section>
  );
}
