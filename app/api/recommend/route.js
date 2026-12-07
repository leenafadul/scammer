export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const type = searchParams.get("type") === "tv" ? "tv" : "movie";

  if (!id) {
    return Response.json({ results: [] });
  }

  const res = await fetch(
    `https://api.themoviedb.org/3/${type}/${encodeURIComponent(id)}/recommendations?api_key=${process.env.TMDB_API_KEY}`
  );
  const data = await res.json();
  return Response.json(data, { status: res.status });
}
