import Opening from "./Opening";
import s from "./world.module.css";

export default function World() {
  return (
    <main id="main" className={s.world}>
      <Opening />
      <div className={s.text}>
        <h1>eve is a personal companion that runs on your Mac.</h1>
        <div>
          <p>
            You talk to it from your iPhone, by text or with the Action Button. It answers questions, does tasks on the Mac, runs
            the lights, music and TV, watches prices and tickets, and remembers what you tell it.
          </p>
          <p>
            Sending, deleting, buying and publishing wait for your yes. Code enforces that, not a model.
          </p>
          <p>
            These are the same eyes eve has in the app and on a small desk robot, with the same expressions, redrawn for the web.
          </p>
          <a href="https://github.com/gurul/eve_01" target="_blank" rel="noreferrer">
            eve on GitHub
          </a>
        </div>
      </div>
    </main>
  );
}
