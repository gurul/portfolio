import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },
  devIndicators: false,
  agentRules: false,
  // The old site had these as pages; here they are sections of the home page.
  redirects: async () => [
    { source: "/projects", destination: "/#projects", permanent: false },
    { source: "/communities", destination: "/#communities", permanent: false },
    { source: "/about", destination: "/#about", permanent: false },
    { source: "/research", destination: "/#research", permanent: false },
  ],
};

export default config;
