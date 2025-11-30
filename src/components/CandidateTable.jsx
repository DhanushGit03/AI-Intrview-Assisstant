import React from "react";

/**
 * CandidateTable props:
 * - data: array of candidate objects
 * - onSelect(candidate)
 */
export default function CandidateTable({ data = [], onSelect }) {
  const rows = data.map((d) => ({ ...d, key: d.id }));

  return (
    <div className="mt-2 overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Email</th>
            <th className="px-4 py-2">Phone</th>
            <th className="px-4 py-2">Score</th>
            <th className="px-4 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td
                className="px-4 py-4 text-center text-gray-500 text-sm"
                colSpan={5}
              >
                No candidates yet.
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr
              key={row.key}
              className="cursor-pointer border-t hover:bg-gray-50"
              onClick={() => onSelect && onSelect(row)}
            >
              <td className="px-4 py-2">{row.name}</td>
              <td className="px-4 py-2">{row.email}</td>
              <td className="px-4 py-2">{row.phone}</td>
              <td className="px-4 py-2">{row.score}</td>
              <td className="px-4 py-2 capitalize">{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
