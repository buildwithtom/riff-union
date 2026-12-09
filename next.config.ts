import type { NextConfig } from "next";
import { publicAuthConfig } from "./src/lib/auth-config";
const auth = publicAuthConfig(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY,
  process.env.RIFF_GOOGLE_AUTH_ENABLED,
);
const config: NextConfig = {
  env: {
    RIFF_BROWSER_AUTH_URL: auth.url,
    RIFF_BROWSER_PUBLISHABLE_KEY: auth.key,
    RIFF_BROWSER_GOOGLE: String(auth.google),
  },
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  devIndicators: false,
  // Repository instructions and dependency upgrades are reviewed in version control.
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
