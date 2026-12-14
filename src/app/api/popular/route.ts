import { popularSongs } from "@/lib/catalogue";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const period = params.get("period") ?? "week",
    lang = params.get("lang") ?? "";
  if (
    !["today", "week", "all"].includes(period) ||
    !["", "English", "Malayalam"].includes(lang)
  )
    return new Response(null, { status: 400 });
  try {
    return Response.json(await popularSongs(period, lang), {
      headers: { "Cache-Control": "private, max-age=30" },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
