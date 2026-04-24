// app/page.tsx
"use client";

import { useState } from "react";
import { ApiResponse } from "@/types";

export default function HomePage() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);
      setResponse(null);

      const entries = input
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter((s) => s !== "");

      if (entries.length === 0) {
        throw new Error("Please enter at least one edge.");
      }

      const res = await fetch("/api/bfhl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: entries }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "An error occurred");
      }

      setResponse(json);
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInput("");
    setResponse(null);
    setError(null);
  };

  const renderTree = (node: string, tree: Record<string, object>, depth = 0): React.ReactNode => {
    return (
      <div key={node + depth} className="font-mono text-sm whitespace-pre leading-relaxed">
        <span className="text-slate-500">{"  ".repeat(depth)}</span>
        {depth > 0 && <span className="text-slate-400">└─ </span>}
        <span className="text-slate-200">{node}</span>
        {Object.entries(tree).map(([childNode, childTree]) =>
          renderTree(childNode, childTree as Record<string, object>, depth + 1)
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-6 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Section 3 - Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg flex justify-between items-center shadow-lg">
            <p>{error}</p>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-400 font-bold text-xl px-2">
              ✕
            </button>
          </div>
        )}

        {/* Section 1 - Input Area */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
          <h1 className="text-3xl font-bold text-white mb-2">BFHL Node Processor</h1>
          <p className="text-slate-400 mb-6">Enter node edges below</p>
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none font-mono mb-6"
            placeholder={`A->B, A->C, B->D\nX->Y, Y->Z, Z->X\nhello, 1->2`}
          />
          
          <div className="flex gap-4">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 px-6 rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
            >
              {loading ? "Processing..." : "Submit"}
            </button>
            <button
              onClick={handleClear}
              disabled={loading}
              className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-medium py-2 px-6 rounded-lg transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Section 2 - Results */}
        {response && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Card 1 - Identity */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-4">Identity Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-slate-400 text-sm mb-1 uppercase tracking-wider">User ID</div>
                  <div className="font-medium text-lg text-indigo-300">{response.user_id}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-sm mb-1 uppercase tracking-wider">Email ID</div>
                  <div className="font-medium text-lg text-indigo-300">{response.email_id}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-sm mb-1 uppercase tracking-wider">College Roll Number</div>
                  <div className="font-medium text-lg text-indigo-300">{response.college_roll_number}</div>
                </div>
              </div>
            </div>

            {/* Card 5 - Summary */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-4">Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-700 p-6 rounded-lg flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold text-indigo-400 mb-2">{response.summary.total_trees}</div>
                  <div className="text-slate-400 text-sm uppercase tracking-wider">Total Trees</div>
                </div>
                <div className="bg-slate-900 border border-slate-700 p-6 rounded-lg flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold text-red-400 mb-2">{response.summary.total_cycles}</div>
                  <div className="text-slate-400 text-sm uppercase tracking-wider">Total Cycles</div>
                </div>
                <div className="bg-slate-900 border border-slate-700 p-6 rounded-lg flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold text-green-400 mb-2">{response.summary.largest_tree_root || "N/A"}</div>
                  <div className="text-slate-400 text-sm uppercase tracking-wider">Largest Tree Root</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 3 - Invalid Entries */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
                <h2 className="text-xl font-bold text-white mb-4">Invalid Entries</h2>
                <div className="flex flex-wrap gap-2">
                  {response.invalid_entries.length > 0 ? (
                    response.invalid_entries.map((entry, idx) => (
                      <span key={idx} className="bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-1 rounded-full text-sm font-mono">
                        {entry}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 italic">None</span>
                  )}
                </div>
              </div>

              {/* Card 4 - Duplicate Edges */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
                <h2 className="text-xl font-bold text-white mb-4">Duplicate Edges</h2>
                <div className="flex flex-wrap gap-2">
                  {response.duplicate_edges.length > 0 ? (
                    response.duplicate_edges.map((edge, idx) => (
                      <span key={idx} className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 px-3 py-1 rounded-full text-sm font-mono">
                        {edge}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 italic">None</span>
                  )}
                </div>
              </div>
            </div>

            {/* Card 2 - Hierarchies */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-white">Hierarchies</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {response.hierarchies.map((hierarchy, idx) => (
                  <div key={idx} className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-sm uppercase tracking-wider">Root</span>
                        <span className="bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 text-xl font-bold px-4 py-1 rounded-lg">
                          {hierarchy.root}
                        </span>
                      </div>
                      
                      {"has_cycle" in hierarchy ? (
                        <span className="bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                          Cycle Detected
                        </span>
                      ) : (
                        <span className="bg-green-500/10 border border-green-500/30 text-green-400 px-3 py-1 rounded-full text-sm font-medium">
                          Depth: {hierarchy.depth}
                        </span>
                      )}
                    </div>

                    {!("has_cycle" in hierarchy) && hierarchy.tree && (
                      <div className="bg-slate-900 border border-slate-700 p-4 rounded-lg overflow-x-auto flex-grow">
                        {Object.entries(hierarchy.tree).map(([rootNode, childrenTree]) =>
                          renderTree(rootNode, childrenTree as Record<string, object>, 0)
                        )}
                      </div>
                    )}
                  </div>
                ))}
                
                {response.hierarchies.length === 0 && (
                  <div className="col-span-full text-center text-slate-500 py-12 bg-slate-800 border border-slate-700 rounded-xl">
                    No hierarchies found in the provided data.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
