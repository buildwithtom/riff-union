/** An explicit release origin is the opt-in to publish the cleared homepage. */
export function publicationOrigin(
  value: string | undefined,
  mode: string | undefined,
) {
  if (!value || mode !== "production") return undefined;
  const origin = new URL(value);
  if (origin.protocol !== "https:" || origin.href !== origin.origin + "/") {
    throw new Error("RIFF_PUBLIC_ORIGIN must be a bare HTTPS origin.");
  }
  return origin.origin;
}

export const publicOrigin = publicationOrigin(
  process.env.RIFF_PUBLIC_ORIGIN,
  process.env.NODE_ENV,
);
