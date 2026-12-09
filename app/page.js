"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";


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
    <main className="p-8 max-w-5xl mx-auto">
      <h1>SCAMMER</h1>
      <h2 className="text-3xl font-bold mb-4">Super Cool Amazing MultiMedia Experience Reccomender</h2>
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
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/?q=${encodeURIComponent(query)}`);
      }}
    >
      <input
        className="border p-2 mr-2"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search a movie or show"
      />
      <button type="submit" className="bg-blue-600 text-white px-4 py-2">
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
    <>
      {message && <p className="mt-4 text-red-600">{message}</p>}

      <h2 className="text-xl font-semibold mt-6">Results</h2>
      <p className="text-sm text-gray-500 mb-2">Click a poster to see recommendations.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* CHANGED: no more .filter() chain, and the type now comes from getType() */}
        {resultsWithPosters.map((r) => (
          <Link key={r.id} href={`/recommendations/${getType(r.media_type)}/${r.id}`}>
            <img src={`https://image.tmdb.org/t/p/w300${r.poster_path}`} alt="" />
            <p>{r.title || r.name}</p>
          </Link>
        ))}
      </div>
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <Search />
    </Suspense>
  );
}