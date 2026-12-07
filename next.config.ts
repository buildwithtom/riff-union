import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  devIndicators: false,
  // Repository instructions and dependency upgrades are reviewed in version control.
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
