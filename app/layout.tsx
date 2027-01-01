import type { Metadata, Viewport } from "next";
import Nav from "@/components/Nav";
import { DESCRIPTION, LINKS, PERSON, SITE_URL } from "@/lib/content";
import "./globals.css";
import "./emblems.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "guru", template: "%s · guru" },
  description: DESCRIPTION,
  authors: [{ name: PERSON.name, url: LINKS.linkedin }],
  openGraph: { type: "website", siteName: "guru", title: "guru", description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">
          skip to content
        </a>
        <Nav />
        <div id="main">{children}</div>
      </body>
    </html>
  );
}
