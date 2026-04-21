"use client";
import { useState } from "react";

interface SearchFilters {
  minRent: number;
  maxRent: number;
}

interface Props {
  onSubmit: (filters: SearchFilters) => void;
  searching: boolean;
}

export function SearchForm({ onSubmit, searching }: Props) {
  const [minRent, setMinRent] = useState(8000);
  const [maxRent, setMaxRent] = useState(18000);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ minRent, maxRent });
      }}
      className="flex flex-wrap items-end gap-4"
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Min Rent (HKD)</span>
        <input
          type="number"
          value={minRent}
          min={0}
          onChange={(e) => setMinRent(Number(e.target.value))}
          className="bg-[#0a0a0a] border border-gray-700 rounded px-3 py-2 text-white w-36 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Max Rent (HKD)</span>
        <input
          type="number"
          value={maxRent}
          min={0}
          onChange={(e) => setMaxRent(Number(e.target.value))}
          className="bg-[#0a0a0a] border border-gray-700 rounded px-3 py-2 text-white w-36 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
        />
      </label>
      <button
        type="submit"
        disabled={searching}
        className="px-8 py-2 bg-cyan-400 text-black font-bold rounded hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {searching ? "Searching..." : "Search"}
      </button>
    </form>
  );
}
