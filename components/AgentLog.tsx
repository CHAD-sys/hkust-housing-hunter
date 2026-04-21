"use client";
import { useEffect, useRef } from "react";

interface Props {
  lines: string[];
}

function lineColor(line: string): string {
  if (line.includes("✓") || line.includes("Done.")) return "text-green-400";
  if (line.includes("✗") || line.toLowerCase().includes("failed") || line.toLowerCase().includes("error")) return "text-red-400";
  if (line.includes("running") || line.includes("Starting")) return "text-yellow-400";
  return "text-gray-400";
}

export function AgentLog({ lines }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  return (
    <div className="terminal-scroll bg-[#080808] border border-gray-800 rounded p-4 h-[300px] overflow-y-auto font-mono text-sm leading-6">
      {lines.length === 0 ? (
        <span className="text-gray-700">Agent log will appear here...</span>
      ) : (
        lines.map((line, i) => (
          <div key={i} className={lineColor(line)}>
            <span className="text-gray-700 select-none mr-1">{">"}</span>
            {line}
          </div>
        ))
      )}
      <div ref={bottomRef} />
    </div>
  );
}
