"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Media = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
};

type Details = {
  title?: string;
  name?: string;
  tagline?: string;
  overview?: string;
  poster_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  runtime?: number;
  number_of_seasons?: number;
  genres?: { id: number; name: string }[];
  vote_average?: number;
};

function formatDate(date?: string) {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatRuntime(minutes?: number) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function Recommendations() {
  const params = useParams<{ type: string; id: string }>();
  const type = params.type === "tv" ? "tv" : "movie";
  const id = params.id;

  const [details, setDetails] = useState<Details | null>(null);
  const [recs, setRecs] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const detailsRes = await fetch(`/api/details?type=${type}&id=${id}`);
      const detailsData = await detailsRes.json();
      console.log("details response:", detailsData);
      if (detailsRes.ok) {
        setDetails(detailsData);
      }

      const res = await fetch(`/api/recommend?type=${type}&id=${id}`);
      const data = await res.json();
      console.log("recommend response:", data);

      if (!res.ok || data.status_message) {
        setMessage(data.status_message || `Request failed (${res.status})`);
        setRecs([]);
      } else {
        setRecs(data.results || []);
        if (!data.results || data.results.length === 0) {
          setMessage("No recommendations found.");
        }
      }
      setLoading(false);
    }
    load();
  }, [type, id]);

  const title = details?.title || details?.name || "";
  const date = type === "tv" ? details?.first_air_date : details?.release_date;
  const year = date ? date.slice(0, 4) : "";

  // Facts shown under the description; empty ones are skipped
  const facts: { label: string; value: string }[] = [
    {
      label: type === "tv" ? "First aired" : "Released",
      value: formatDate(date),
    },
    type === "tv"
      ? {
          label: "Seasons",
          value: details?.number_of_seasons ? String(details.number_of_seasons) : "",
        }
      : { label: "Runtime", value: formatRuntime(details?.runtime) },
    {
      label: "Genres",
      value: (details?.genres || []).map((g) => g.name).join(", "),
    },
    {
      label: "TMDB rating",
      value: details?.vote_average ? `${details.vote_average.toFixed(1)} / 10` : "",
    },
  ].filter((f) => f.value);

  return (
    <main className="p-8 max-w-5xl mx-auto">
      {/* Going back in history keeps the search the user typed */}
      <button
        className="text-blue-600 underline mb-6"
        onClick={() => window.history.back()}
      >
        ← Back to search
      </button>

      {loading && !details && <p>Loading…</p>}

      {details && (
        <section className="flex flex-col sm:flex-row gap-6 mb-10">
          {details.poster_path && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`https://image.tmdb.org/t/p/w300${details.poster_path}`}
              alt=""
              className="w-48 self-start rounded"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold">
              {title} {year && <span className="font-normal text-gray-500">({year})</span>}
            </h1>
            {details.tagline && (
              <p className="italic text-gray-600 mt-1">{details.tagline}</p>
            )}
            <p className="mt-4">{details.overview || "No description available."}</p>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {facts.map((f) => (
                <div key={f.label} className="contents">
                  <dt className="font-semibold">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <h2 className="text-2xl font-bold mb-4">
        {title ? `Because you liked ${title}` : "Recommended for you"}
      </h2>

      {loading && <p>Loading recommendations…</p>}
      {message && <p className="mt-4 text-red-600">{message}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {recs
          .filter((r) => r.poster_path)
          .map((r) => (
            <Link key={r.id} href={`/recommendations/${type}/${r.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://image.tmdb.org/t/p/w300${r.poster_path}`} alt="" />
              <p>{r.title || r.name}</p>
            </Link>
          ))}
      </div>

      <p className="mt-8">
        <Link href="/" className="text-blue-600 underline">
          New search
        </Link>
      </p>
    </main>
  );
}

export default function RecommendationsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <Recommendations />
    </Suspense>
  );
}
