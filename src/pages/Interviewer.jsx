import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import CandidateTable from "../components/CandidateTable";
import { removeCandidate } from "../redux/candidateSlice";

export default function Interviewer() {
  const candidates = useSelector((s) => s.candidatesState.candidates || []);
  const dispatch = useDispatch();
  const currentCandidateId = useSelector(
    (s) => s.candidatesState.currentCandidateId
  ); // Added

  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");

  const filtered = candidates
    .filter((c) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => (b.score || 0) - (a.score || 0)); // order by score desc

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Interviewer Dashboard</h2>
      <div className="mb-3 flex gap-2">
        <input
          type="text"
          placeholder="Search by name or email"
          className="w-full max-w-sm rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <CandidateTable data={filtered} onSelect={(c) => setSelected(c)} />

      {selected && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-xl rounded-lg bg-white shadow-lg">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h3 className="text-lg font-semibold">{selected.name}</h3>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setSelected(null)}
              >
                ✕
              </button>
            </div>
            <div className="px-4 py-3 text-sm text-gray-800 max-h-[70vh] overflow-y-auto">
              <p>
                <b>Email:</b> {selected.email}
              </p>
              <p>
                <b>Phone:</b> {selected.phone}
              </p>
              <p>
                <b>Score:</b> {selected.score || 0}
              </p>
              <p>
                <b>Summary:</b> {selected.summary}
              </p>
              <div className="mt-3">
                <h4 className="font-semibold mb-1">Q &amp; A</h4>
                {(selected.answers || []).map((a, i) => (
                  <div
                    key={i}
                    className="border-b border-gray-200 py-2 text-sm"
                  >
                    <div className="font-medium">
                      Q{i + 1}:{" "}
                      <span className="font-normal">{a.question}</span>
                    </div>
                    <div className="mt-1">
                      <b>A:</b> {a.answer}
                    </div>
                    <div className="mt-1">
                      <b>Score:</b> {a.score}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
