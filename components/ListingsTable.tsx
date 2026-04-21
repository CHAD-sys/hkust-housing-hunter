"use client";
import { useState } from "react";
import type { Listing } from "../lib/schema";

interface Props {
  listings: Listing[];
}

export function ListingsTable({ listings }: Props) {
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  if (listings.length === 0) {
    return (
      <div className="text-gray-600 text-sm py-12 text-center">
        No listings yet. Try a search.
      </div>
    );
  }

  const sorted = [...listings].sort((a, b) =>
    sortDir === "asc" ? a.rent_hkd - b.rent_hkd : b.rent_hkd - a.rent_hkd
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
            <th className="text-left py-2 px-2 w-16">Photo</th>
            <th className="text-left py-2 px-2">Building</th>
            <th className="text-left py-2 px-2">District</th>
            <th
              className="text-left py-2 px-2 cursor-pointer hover:text-cyan-400 select-none transition-colors"
              onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
            >
              Rent {sortDir === "asc" ? "↑" : "↓"}
            </th>
            <th className="text-left py-2 px-2">Area</th>
            <th className="text-left py-2 px-2">Beds</th>
            <th className="text-left py-2 px-2 hidden md:table-cell">Agent</th>
            <th className="text-left py-2 px-2"></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((l) => (
            <tr
              key={l.source_id}
              className="border-b border-gray-800/40 hover:bg-[#111] transition-colors"
            >
              <td className="py-2 px-2">
                {l.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={l.photo}
                    alt=""
                    width={56}
                    height={56}
                    className="w-14 h-14 object-cover rounded"
                  />
                ) : (
                  <div className="w-14 h-14 bg-gray-800 rounded flex items-center justify-center text-gray-600 text-xs">
                    —
                  </div>
                )}
              </td>
              <td className="py-2 px-2 font-medium text-white">{l.building}</td>
              <td className="py-2 px-2 text-gray-400 whitespace-nowrap">{l.district}</td>
              <td className="py-2 px-2 text-cyan-400 font-mono whitespace-nowrap">
                HK${l.rent_hkd.toLocaleString()}
              </td>
              <td className="py-2 px-2 text-gray-400 whitespace-nowrap">
                {l.area_sqft != null ? `${l.area_sqft} ft²` : "—"}
              </td>
              <td className="py-2 px-2 text-gray-400">{l.bedrooms ?? "—"}</td>
              <td className="py-2 px-2 text-gray-500 text-xs hidden md:table-cell">
                {l.agent ?? "—"}
              </td>
              <td className="py-2 px-2">
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 text-xs transition-colors"
                >
                  View →
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
