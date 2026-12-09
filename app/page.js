"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BulbRow, Sprockets, getYear } from "./components/landing";


function getType(mediaType) {
  if (mediaType === "tv") {
    return "tv";
  }
  return "movie";
}

function Search() {
  const searchParams = useSearchParams();

  let q = searchParams.get("q");
  if (!q) {
    q = "";
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col items-center gap-3 rounded-[10px] border-2 border-gold bg-velvet-dark px-6 py-5">
        <BulbRow count={32} />
        <h1 className="font-marquee text-6xl leading-[1.1] tracking-[2px] text-gold sm:text-7xl">SCAMMER</h1>
        <p className="text-center font-label text-sm uppercase tracking-[3px] text-cream-muted sm:text-base">
          Super Cool Amazing MultiMedia Experience Recommender
        </p>
        <BulbRow count={32} />
      </header>

      {/* key={q} refills the box with the search when returning to this page */}
      <SearchForm key={`form-${q}`} initialQuery={q} />
      {q && <Results key={`results-${q}`} q={q} />}
    </main>
  );
}

function SearchForm({ initialQuery }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  return (
    <form
      className="mx-auto flex w-full max-w-2xl flex-wrap gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/?q=${encodeURIComponent(query)}`);
      }}
    >
      <label htmlFor="search" className="sr-only">Search a movie or show</label>
      <input
        id="search"
        className="min-w-0 flex-[1_1_300px] rounded-md border-2 border-gold bg-velvet-dark px-4 py-3 text-lg text-cream placeholder:text-cream-dim focus:outline-none focus:ring-[3px] focus:ring-gold/35"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search a movie or show"
      />
      <button
        type="submit"
        className="min-h-11 cursor-pointer rounded-md bg-gold px-6 py-3 font-label uppercase tracking-[3px] text-velvet hover:bg-cream"
      >
        Search
      </button>
    </form>
  );
}

function Results({ q }) {
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function search() {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();

      if (!res.ok || data.status_message) {
        setMessage(data.status_message || `Request failed (${res.status})`);
        setResults([]);
        return;
      }

      setResults(data.results || []);
      if (!data.results || data.results.length === 0) {
        setMessage("No results found.");
      }
    }
    search();
  }, [q]);

  const resultsWithPosters = [];
  for (let i = 0; i < results.length; i++) {
    if (results[i].poster_path) {
      resultsWithPosters.push(results[i]);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      {message && <p className="text-center font-label text-gold">{message}</p>}

      {resultsWithPosters.length > 0 && (
        <div className="rounded-md bg-film px-6 sm:px-8">
          <Sprockets count={28} />
          <div className="grid grid-cols-2 gap-6 py-3 sm:grid-cols-3 lg:grid-cols-4">
            {resultsWithPosters.map((r) => (
              <Link
                key={r.id}
                href={`/recommendations/${getType(r.media_type)}/${r.id}`}
                className="group flex flex-col items-center gap-2"
              >
                <img
                  src={`https://image.tmdb.org/t/p/w300${r.poster_path}`}
                  alt=""
                  className="aspect-[2/3] w-full border border-gold/50 object-cover group-hover:border-gold"
                />
                <span className="text-center font-label text-[15px] leading-snug text-cream">
                  {r.title || r.name} <span className="text-cream-dim">({getYear(r)})</span>
                </span>
              </Link>
            ))}
          </div>
          <Sprockets count={28} />
        </div>
      )}
    </section>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <Search />
    </Suspense>
  );
}