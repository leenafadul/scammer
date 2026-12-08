"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

function formatDate(date) {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatRuntime(minutes) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function Recommendations() {
  const params = useParams();
  const id = params.id;

  let type = "movie";
  if (params.type === "tv") {
    type = "tv";
  }

  const [details, setDetails] = useState(null);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const detailsRes = await fetch(`/api/details?type=${type}&id=${id}`);
      const detailsData = await detailsRes.json();
      if (detailsRes.ok) {
        setDetails(detailsData);
      }

      const res = await fetch(`/api/recommend?type=${type}&id=${id}`);
      const data = await res.json();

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

  // Work out the values we show, using plain if statements
  let title = "";
  let date = "";
  let year = "";
  let genreNames = "";

  if (details) {
    title = details.title || details.name;

    if (type === "tv") {
      date = details.first_air_date;
    } else {
      date = details.release_date;
    }

    if (date) {
      year = date.slice(0, 4);
    }

    // Build the genre list with a for loop
    if (details.genres) {
      const names = [];
      for (let i = 0; i < details.genres.length; i++) {
        names.push(details.genres[i].name);
      }
      genreNames = names.join(", ");
    }
  }

  // Only keep recommendations that have a poster
  const recsWithPosters = [];
  for (let i = 0; i < recs.length; i++) {
    if (recs[i].poster_path) {
      recsWithPosters.push(recs[i]);
    }
  }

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
        <section className="flex gap-6 mb-10">
          {details.poster_path && (
            <img
              src={`https://image.tmdb.org/t/p/w300${details.poster_path}`}
              alt=""
              className="w-48 self-start rounded"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold">
              {title} {year && <span className="text-gray-500">({year})</span>}
            </h1>
            {details.tagline && <p className="italic mt-1">{details.tagline}</p>}
            <p className="mt-4">{details.overview || "No description available."}</p>

            <div className="mt-4">
              {date && (
                <p>
                  <strong>{type === "tv" ? "First aired" : "Released"}:</strong>{" "}
                  {formatDate(date)}
                </p>
              )}
              {type === "tv" && details.number_of_seasons > 0 && (
                <p>
                  <strong>Seasons:</strong> {details.number_of_seasons}
                </p>
              )}
              {type === "movie" && details.runtime > 0 && (
                <p>
                  <strong>Runtime:</strong> {formatRuntime(details.runtime)}
                </p>
              )}
              {genreNames && (
                <p>
                  <strong>Genres:</strong> {genreNames}
                </p>
              )}
              {details.vote_average > 0 && (
                <p>
                  <strong>TMDB rating:</strong> {details.vote_average.toFixed(1)} / 10
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      <h2 className="text-2xl font-bold mb-4">
        {title ? `Because you liked ${title}` : "Recommended for you"}
      </h2>

      {loading && <p>Loading recommendations…</p>}
      {message && <p className="mt-4 text-red-600">{message}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {recsWithPosters.map((r) => (
          <Link key={r.id} href={`/recommendations/${type}/${r.id}`}>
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
    <Suspense fallback={<p>Loading…</p>}>
      <Recommendations />
    </Suspense>
  );
}