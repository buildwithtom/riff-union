export function publicAuthConfig(endpoint = "", key = "", google = "false") {
  if (!endpoint && !key) return { url: "", key: "", google: false };
  const url = new URL(endpoint);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    (url.protocol !== "https:" && !(loopback && url.protocol === "http:")) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error(
      "Use the HTTPS Supabase project origin or a loopback development origin.",
    );
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))
    throw new Error("A Supabase sb_publishable_ key is required.");
  return { url: url.origin, key, google: google === "true" };
}
