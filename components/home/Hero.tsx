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
        <img src="/media/hero/cherry-blossoms.webp" alt="Pink cherry blossoms in front of brick gothic halls under a clear blue sky" width={2044} height={997} fetchPriority="high" />
        <figcaption>University of Washington cherry blossoms</figcaption>
      </figure>
    </section>
  );
}
