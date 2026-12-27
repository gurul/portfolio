// React hoists the title, meta and link tags into <head>. Everything here comes
// from pageData() in the page's loader. The JSON-LD stays in the body and is
// server-rendered, so crawlers that never run JavaScript still read it; "<" is
// escaped so a string can never close the script tag.
export default function PageHead({ page }) {
  const { head, jsonLd } = page;
  return (
    <>
      <title>{head.title}</title>
      {head.meta.map((attrs) => (
        <meta key={attrs.name ?? attrs.property} {...attrs} />
      ))}
      {head.links.map((attrs) => (
        <link key={`${attrs.rel} ${attrs.href}`} {...attrs} />
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd.replace(/</g, "\\u003c") }}
      />
    </>
  );
}
