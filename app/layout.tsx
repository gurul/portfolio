import type { ReactElement, ReactNode } from "react";
import CrosshairHelix from "../components/CrosshairHelix";
import CrosshairPhoenix from "../components/CrosshairPhoenix";
import CrosshairSun from "../components/CrosshairSun";
import DecodeIntro from "../components/DecodeIntro";
import FitViewport from "../components/FitViewport";
import GifAsciiPlayer from "../components/GifAsciiPlayer";
import IntroGate from "../components/IntroGate";
import RouteMode from "../components/RouteMode";
import SiteNav from "../components/SiteNav";
import StarfieldBackground from "../components/StarfieldBackground";
import "./fonts.css";
import "./style.css";

// Vessel gives layouts no pathname, and the nav needs one while rendering on
// the server. The layout's child is the page element, so read the `path` its
// loader returned. Error pages have none. This leans on Vessel internals:
// recheck it when upgrading vessel-react.
function pagePath(children: ReactNode): string | null {
  const page = children as ReactElement<{ data?: { path?: string } }> | null;
  return page?.props?.data?.path ?? null;
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const pathname = pagePath(children);

  return (
    <>
      <link rel="icon" href="/icon.png" sizes="192x192" type="image/png" />
      {["latin", "latin-italic"].map((face) => (
        <link
          key={face}
          rel="preload"
          href={`/fonts/jetbrains-mono-${face}.woff2`}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      ))}
      <noscript>
        <style>{`.site-nav, .page-shell { opacity: 1 !important; }`}</style>
      </noscript>
      <RouteMode pathname={pathname} />
      <FitViewport pathname={pathname} />
      <IntroGate />
      <StarfieldBackground />
      <div className="crosshair" aria-hidden="true">
        {/* Both rails are DNA double helices drawn in by a phoenix each; the
            sun ignites as CSS, then hands over to the radiance-cascades
            field once it has compiled. */}
        <CrosshairHelix orientation="vertical" />
        <CrosshairHelix orientation="horizontal" />
        <CrosshairPhoenix orientation="v" />
        <CrosshairPhoenix orientation="h" />
        <CrosshairSun />
      </div>
      <SiteNav pathname={pathname} />
      {/* The nav persists across navigations, so it decodes once per load. */}
      <DecodeIntro selector=".site-nav" once="site-nav" />
      {children}
      <GifAsciiPlayer pathname={pathname} />
      <div className="rotate-gate">
        <p className="rotate-gate__message">
          <span className="rotate-gate__glyph" aria-hidden="true">
            ⟳
          </span>
          please flip your phone back to portrait — this site is built
          upright.
        </p>
      </div>
    </>
  );
}
