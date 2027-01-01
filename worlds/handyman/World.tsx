import Opening from "./Opening";
import s from "./handyman.module.css";

export default function World() {
  return (
    <main className={s.world}>
      <header className={s.head}>
        <h1>handyman</h1>
        <p>every website should teach itself. ask a question on any site and a hand points at the real button, one step at a time.</p>
      </header>
      <Opening />

      <div className={s.story}>
        <section>
          <h2>it looks at the page you are on</h2>
          <p>
            docs and product tours are written once, about a version that no longer exists. handyman takes a screenshot of the live page, asks a computer-use model for the next
            single step, and matches the answer to a real element before it points.
          </p>
        </section>
        <section>
          <h2>you stay in control</h2>
          <p>
            the hand points and you click. your own click on the real thing moves the tour along, across page loads, until you have your answer. it only takes over if you press
            &ldquo;do it for me&rdquo;, and it never types over something you wrote.
          </p>
        </section>
        <section>
          <h2>it works on sites nobody prepared</h2>
          <p>
            a Chrome extension carries the same widget onto any website. H Company&rsquo;s Holo3 reads the screen, and Gradium handles speaking and listening, so you can ask out
            loud.
          </p>
        </section>
      </div>

      <figure className={s.award}>
        <img
          src="/media/handyman/award-1800.webp"
          srcSet="/media/handyman/award-900.webp 900w, /media/handyman/award-1800.webp 1800w"
          sizes="(max-width: 1320px) 94vw, 1320px"
          width={1800}
          height={1200}
          loading="lazy"
          alt="The Handyman team on stage in a shower of confetti, holding a large second place check from the Computer Use Agent Hack."
        />
        <figcaption>2nd place at the Computer Use Agent Hack by NVIDIA, Accel, H Company, Gradium and AWS. San Francisco, July 12, 2026. 48 hours, 120 builders.</figcaption>
      </figure>

      <p className={s.links}>
        <a href="https://github.com/gurul/handyman" target="_blank" rel="noreferrer">
          the code on GitHub
        </a>
        <a href="https://www.youtube.com/watch?v=Z195n8YuVeU" target="_blank" rel="noreferrer">
          the launch video
        </a>
      </p>
    </main>
  );
}
