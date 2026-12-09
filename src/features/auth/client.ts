import type { SupabaseClient } from "@supabase/supabase-js";

export const authConfigured = Boolean(process.env.RIFF_BROWSER_AUTH_URL);
export const googleEnabled = process.env.RIFF_BROWSER_GOOGLE === "true";
export const unavailable = "Account access is unavailable on this site.";
let client: Promise<SupabaseClient> | undefined;
export function getClient() {
  if (!authConfigured) throw new Error(unavailable);
  return (client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(
      process.env.RIFF_BROWSER_AUTH_URL!,
      process.env.RIFF_BROWSER_PUBLISHABLE_KEY!,
      {
        auth: {
          flowType: "pkce",
          detectSessionInUrl: false,
          persistSession: true,
          autoRefreshToken: true,
        },
      },
    ),
  ));
}
