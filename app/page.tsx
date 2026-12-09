"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

type Media = {
  id: number;
  title?: string;
  name?: string;
  media_type?: string;
  poster_path: string | null;
};

function Search() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";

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

function SearchForm({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // Puts the search in the address (/?q=...) so Back keeps the results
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

function Results({ q }: { q: string }) {
  const [results, setResults] = useState<Media[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function search() {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      console.log("search response:", data);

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

  return (
    <>
      {message && <p className="mt-4 text-red-600">{message}</p>}

      <h2 className="text-xl font-semibold mt-6">Results</h2>
      <p className="text-sm text-gray-500 mb-2">Click a poster to see recommendations.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {results
          .filter((r) => r.poster_path)
          .map((r) => {
            const type = r.media_type === "tv" ? "tv" : "movie";
            return (
              <Link key={r.id} href={`/recommendations/${type}/${r.id}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`https://image.tmdb.org/t/p/w300${r.poster_path}`} alt="" />
                <p>{r.title || r.name}</p>
              </Link>
            );
          })}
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
