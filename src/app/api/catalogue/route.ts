import { catalogue } from "@/lib/catalogue";
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams,
    page = Number(p.get("page") || 0);
  if (!Number.isSafeInteger(page) || page < 0 || page > 100000)
    return Response.json({ error: "Invalid page" }, { status: 400 });
  try {
    return Response.json(
      await catalogue(
        (p.get("q") || "").slice(0, 240),
        p.get("lang") || "",
        page,
      ),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Catalogue unavailable" }, { status: 503 });
  }
}
