"use client";

import { useState } from "react";

type Media = {
  id: number;
  title?: string;
  name?: string;
  media_type?: string;
  poster_path: string | null;
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Media[]>([]);
  const [recs, setRecs] = useState<Media[]>([]);
  const [message, setMessage] = useState("");

  async function search() {
    setMessage("");
    setRecs([]);
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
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

  async function getRecs(item: Media) {
    const type = item.media_type === "tv" ? "tv" : "movie";
    const res = await fetch(`/api/recommend?type=${type}&id=${item.id}`);
    const data = await res.json();
    console.log("recommend response:", data);
    setRecs(data.results || []);
  }

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Movie & TV Recommender</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search();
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

      {message && <p className="mt-4 text-red-600">{message}</p>}

      <h2 className="text-xl font-semibold mt-6">Results</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {results
          .filter((r) => r.poster_path)
          .map((r) => (
            <div key={r.id} className="cursor-pointer" onClick={() => getRecs(r)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://image.tmdb.org/t/p/w300${r.poster_path}`} alt="" />
              <p>{r.title || r.name}</p>
            </div>
          ))}
      </div>

      <h2 className="text-xl font-semibold mt-6">Recommended for you</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {recs
          .filter((r) => r.poster_path)
          .map((r) => (
            <div key={r.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://image.tmdb.org/t/p/w300${r.poster_path}`} alt="" />
              <p>{r.title || r.name}</p>
            </div>
          ))}
      </div>
    </main>
  );
}
