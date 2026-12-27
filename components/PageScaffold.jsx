import DecodeIntro from "./DecodeIntro";
import PageHead from "./PageHead";
import {
  PAGE_DECODE_DONE_EVENT,
  WATERFALL_DONE_EVENT,
  WATERFALL_LEAD_EVENT,
} from "../lib/textDecode";

export default function PageScaffold({ page, children, scrollable = false }) {
  return (
    <main className={scrollable ? "page-shell page-shell--scrollable" : "page-shell"}>
      <PageHead page={page} />
      <section className="intro-grid">
        <div className="intro-spacer" aria-hidden="true" />
        <div className="copy-column">{children}</div>
      </section>
      {/* Each page's copy decodes on its first visit this session and shows
          instantly on revisits; a full reload clears the slate. The
          narratives line listens for the done event and takes the last step
          of the waterfall itself. */}
      <DecodeIntro
        selector=".page-shell"
        exclude=".currently-reading"
        reveal=".commit-history-viewport"
        once="page"
        perPath
        doneEvent={PAGE_DECODE_DONE_EVENT}
        finalEvent={WATERFALL_DONE_EVENT}
        finalLeadEvent={WATERFALL_LEAD_EVENT}
        finalUnless=".currently-reading"
      />
    </main>
  );
}
