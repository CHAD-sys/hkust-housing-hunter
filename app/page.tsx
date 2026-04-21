"use client";
import { useState } from "react";
import { SearchForm } from "../components/SearchForm";
import { AgentLog } from "../components/AgentLog";
import { ListingsTable } from "../components/ListingsTable";
import type { Listing } from "../lib/schema";

interface Stats {
  total: number;
  unique: number;
  elapsedMs: number;
}

export default function Home() {
  const [logLines, setLogLines] = useState<string[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [searching, setSearching] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  function addLog(line: string) {
    setLogLines((prev) => [...prev, line]);
  }

  async function handleSearch(filters: { minRent: number; maxRent: number }) {
    setLogLines([]);
    setListings([]);
    setStats(null);
    setSearching(true);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filters),
      });

      if (!res.ok || !res.body) {
        addLog(`✗ HTTP ${res.status} — search failed`);
        setSearching(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const raw = line.slice("data:".length).trim();
          if (!raw) continue;

          let event: Record<string, unknown>;
          try {
            event = JSON.parse(raw);
          } catch {
            continue;
          }

          const type = event.type as string;

          if (type === "start") {
            addLog(`Starting ${event.totalUrls} agents...`);
          } else if (type === "url_progress") {
            addLog(`[${event.label}] running...`);
          } else if (type === "url_done") {
            const secs = ((event.elapsedMs as number) / 1000).toFixed(1);
            addLog(`[${event.label}] ✓ ${event.listingsCount} listings in ${secs}s`);
          } else if (type === "url_failed") {
            addLog(`[${event.label}] ✗ ${event.error}`);
          } else if (type === "listings_batch") {
            setListings((prev) => [...prev, ...(event.listings as Listing[])]);
          } else if (type === "complete") {
            const secs = ((event.elapsedMs as number) / 1000).toFixed(1);
            addLog(`Done. ${event.uniqueListings} unique listings in ${secs}s.`);
            setStats({
              total: event.totalListings as number,
              unique: event.uniqueListings as number,
              elapsedMs: event.elapsedMs as number,
            });
            setSearching(false);
          }
        }
      }
    } catch (err) {
      addLog(`✗ ${(err as Error).message}`);
      setSearching(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-gray-100 px-6 py-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            HKUST Housing Hunter
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            4 sites. One search. Real commute times.
          </p>
        </div>

        {/* Search */}
        <div className="bg-[#151515] border border-gray-800 rounded-lg px-6 py-5 mb-6">
          <SearchForm onSubmit={handleSearch} searching={searching} />
        </div>

        {/* Two-panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Agent Log */}
          <div className="bg-[#151515] border border-gray-800 rounded-lg p-5">
            <h2 className="text-xs uppercase tracking-wider text-gray-500 mb-3 font-medium">
              Agent Log
            </h2>
            <AgentLog lines={logLines} />
          </div>

          {/* Results */}
          <div className="bg-[#151515] border border-gray-800 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs uppercase tracking-wider text-gray-500 font-medium">
                Results{" "}
                {listings.length > 0 && (
                  <span className="text-cyan-400">({listings.length})</span>
                )}
              </h2>
              {stats && (
                <span className="text-xs text-gray-600">
                  {stats.unique} unique · {(stats.elapsedMs / 1000).toFixed(1)}s
                </span>
              )}
            </div>
            <ListingsTable listings={listings} />
          </div>

        </div>
      </div>
    </main>
  );
}
