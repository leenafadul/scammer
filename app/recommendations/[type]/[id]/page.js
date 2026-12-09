"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BulbRow, Sprockets, getYear } from "../../../components/landing";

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

function StubCell({ label, value, last }) {
  let classes = "flex-1 px-3.5 py-2.5";
  if (!last) {
    classes = classes + " border-r-2 border-dashed border-stub-line";
  }
  return (
    <div className={classes}>
      <p className="text-[11px] uppercase tracking-[2px] text-stub-label">{label}</p>
      <p className="text-lg font-medium">{value || "—"}</p>
    </div>
  );
}

function StarRating({ score }) {
  const filled = Math.round(score / 2);
  const stars = [];
  for (let i = 0; i < 5; i++) {
    stars.push(i < filled);
  }
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1 text-gold" role="img" aria-label={`Rated ${filled} out of 5 stars`}>
        {stars.map((isFilled, i) => (
          <svg key={i} className="size-[22px]" viewBox="0 0 24 24" fill={isFilled ? "currentColor" : "none"}
            stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z" />
          </svg>
        ))}
      </div>
      <span className="font-label text-[15px] tracking-wide text-cream-muted">{score.toFixed(1)} / 10</span>
    </div>
  );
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

    if (details.genres) {
      const names = [];
      for (let i = 0; i < details.genres.length; i++) {
        names.push(details.genres[i].name);
      }
      genreNames = names.join(", ");
    }
  }

  const recsWithPosters = [];
  for (let i = 0; i < recs.length; i++) {
    if (recs[i].poster_path) {
      recsWithPosters.push(recs[i]);
    }
  }

  return (
    <main className="mx-auto flex max-w-[1440px] flex-col gap-14 px-6 py-10 lg:flex-row lg:px-14">
      {/* LEFT: the movie or show */}
      <section className="flex min-w-0 flex-1 flex-col gap-7">
        <button
          onClick={() => window.history.back()}
          className="flex min-h-11 items-center gap-3 self-start font-label text-[15px] uppercase tracking-[3px] text-gold hover:text-cream"
        >
          <svg className="size-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5" />
            <path d="M11 6l-6 6 6 6" />
          </svg>
          Back to search
        </button>

        {loading && !details && <p className="font-label">Loading…</p>}

        {details && (
          <>
            <div className="flex flex-col gap-9 sm:flex-row sm:items-start">
              {details.poster_path && (
                <div className="self-start border-2 border-gold bg-velvet-dark p-2.5 shadow-[0_0_0_6px_#1A0709,0_0_0_8px_rgba(226,185,91,0.45)]">
                  <img
                    src={`https://image.tmdb.org/t/p/w500${details.poster_path}`}
                    alt={`Poster for ${title}`}
                    className="aspect-[2/3] w-[260px] object-cover"
                  />
                </div>
              )}

              <div className="flex min-w-0 flex-1 flex-col gap-3.5 pt-1.5">
                <p className="font-label text-[13px] uppercase tracking-[4px] text-gold">Now showing</p>
                <h1 className="font-marquee text-[46px] leading-[1.05]">{title}</h1>
                {details.tagline && (
                  <p className="font-tagline text-[22px] italic text-cream-muted">“{details.tagline}”</p>
                )}

                <div className="mt-1.5 flex rounded-md bg-cream font-label text-velvet">
                  <StubCell
                    label={type === "tv" ? "First aired" : "Year"}
                    value={type === "tv" ? formatDate(date) : year}
                  />
                  <StubCell label="Genre" value={genreNames} />
                  <StubCell
                    label={type === "tv" ? "Seasons" : "Runtime"}
                    value={type === "tv" ? details.number_of_seasons : formatRuntime(details.runtime)}
                    last
                  />
                </div>

                {details.vote_average > 0 && <StarRating score={details.vote_average} />}
              </div>
            </div>

            <div className="max-w-[640px] border-t border-gold/40 pt-5.5">
              <p className="mb-2.5 font-label text-[13px] uppercase tracking-[4px] text-gold">Synopsis</p>
              <p className="text-[17px] leading-[1.65] text-cream-soft">
                {details.overview || "No description available."}
              </p>
            </div>
          </>
        )}
      </section>

      {/* RIGHT: recommendations */}
      <section className="flex flex-col gap-5.5 lg:w-[640px] lg:shrink-0">
        <div className="flex flex-col items-center gap-2.5 rounded-[10px] border-2 border-gold bg-velvet-dark px-4.5 py-3">
          <BulbRow />
          <h2 className="text-center font-marquee text-[26px] tracking-wide">
            {title ? (
              <>Because you liked <span className="text-gold">{title}</span></>
            ) : (
              "Recommended for you"
            )}
          </h2>
          <BulbRow />
        </div>

        {loading && <p className="font-label">Loading recommendations…</p>}
        {message && <p className="font-label text-gold">{message}</p>}

        {recsWithPosters.length > 0 && (
          <div className="rounded-md bg-film px-8">
            <Sprockets />
            <div className="grid grid-cols-2 gap-x-7 gap-y-5 py-2 sm:grid-cols-3">
              {recsWithPosters.map((r) => (
                <Link key={r.id} href={`/recommendations/${type}/${r.id}`} className="group flex flex-col items-center gap-2">
                  <img
                    src={`https://image.tmdb.org/t/p/w300${r.poster_path}`}
                    alt=""
                    className="aspect-[2/3] w-full max-w-[132px] border border-gold/50 object-cover group-hover:border-gold"
                  />
                  <span className="text-center font-label text-sm leading-snug text-cream">
                    {r.title || r.name} <span className="text-cream-dim">({getYear(r)})</span>
                  </span>
                </Link>
              ))}
            </div>
            <Sprockets />
          </div>
        )}

        <Link href="/" className="self-start font-label text-[15px] uppercase tracking-[3px] text-gold hover:text-cream">
          New search
        </Link>
      </section>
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