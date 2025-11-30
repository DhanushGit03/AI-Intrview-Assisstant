import React from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  setCurrentCandidate,
  clearCurrentCandidate,
} from "../redux/candidateSlice";

export default function WelcomeBackModal({ open, onClose }) {
  const dispatch = useDispatch();
  const currentId = useSelector((s) => s.candidatesState.currentCandidateId);
  const candidate = useSelector((s) =>
    s.candidatesState.candidates.find((c) => c.id === currentId)
  );

  if (!candidate || !open) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-lg font-semibold">Welcome Back</h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="px-4 py-3 text-sm text-gray-800">
          <p>
            We found an unfinished interview for{" "}
            <b>{candidate.name || "Unknown"}</b>.
          </p>
          <p>Score so far: {candidate.score ?? 0}</p>
        </div>
        <div className="flex justify-end gap-2 border-t px-4 py-3">
          <button
            className="px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-100"
            onClick={() => {
              dispatch(clearCurrentCandidate());
              onClose();
            }}
          >
            Dismiss
          </button>
          <button
            className="px-4 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700"
            onClick={onClose}
          >
            Continue Session
          </button>
        </div>
      </div>
    </div>
  );
}
