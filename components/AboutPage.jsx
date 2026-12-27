import { Fragment } from "react";
import ExperiencingNarratives from "./ExperiencingNarratives";
import PageScaffold from "./PageScaffold";

// Served at both "/" and "/about"; the data comes from lib/about.server.js.
export default function AboutPage({ data }) {
  return (
    <PageScaffold page={data}>
      <p>
        My name is{" "}
        <a
          className="name-link"
          href={data.nameLink}
          target="_blank"
          rel="noreferrer"
        >
          {data.fullName}
        </a>
        , <span className="inline-nowrap">or Guru (గురు) for short.</span>
      </p>
      <p>
        I build at the intersection of AI, memory, human experience, and the
        physical world. I studied CS at the University of Washington.
      </p>
      <p>
        I love reading, writing, designing, dancing, working out, playing
        sports, making music and spending quality time with loved ones.
      </p>
      <p>
        I'm heavily inspired by{" "}
        <a
          className="name-link"
          href={data.inspiration.daVinci}
          target="_blank"
          rel="noreferrer"
        >
          Leonardo da Vinci
        </a>
        , the original{" "}
        <a
          className="name-link"
          href={data.inspiration.renaissanceMan}
          target="_blank"
          rel="noreferrer"
        >
          Renaissance man
        </a>
        . I want to live the
        same way: endlessly curious, learning and making across every
        discipline I can reach.
      </p>

      {/* rel="me" tells crawlers each profile is the same person as this site. */}
      <p>
        {data.profiles.map((profile, i) => {
          const isLast = i === data.profiles.length - 1;
          return (
            <Fragment key={profile.key}>
              <span className="inline-nowrap">
                {isLast ? "and " : i === 0 ? "you can find " : ""}
                {profile.lead}{" "}
                <a
                  className="commit-history-link"
                  href={profile.href}
                  target="_blank"
                  rel="me noreferrer"
                >
                  {profile.label}
                </a>
                {isLast ? "." : ","}
              </span>
              {isLast ? null : " "}
            </Fragment>
          );
        })}
      </p>

      <section className="commit-history" aria-label="GitHub commit history">
        <div className="commit-history-viewport">
          <img
            className="commit-history-image"
            src="https://ghchart.rshah.org/gurul"
            width={663}
            height={104}
            alt="GitHub contribution chart for gurul, cropped to the last six months"
          />
        </div>

        <div className="commit-history-meta">
          {data.contributions !== null && (
            <p className="commit-history-count">
              <span>{data.contributions} contributions</span>
              <span>in the last year</span>
            </p>
          )}
        </div>
      </section>

      <ExperiencingNarratives entries={data.narratives} />
    </PageScaffold>
  );
}
