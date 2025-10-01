import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import CandidateTable from "../components/CandidateTable";
import { Modal, Button, Input } from "antd";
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
      <h2>Interviewer Dashboard</h2>
      <div style={{ marginBottom: 12, display: "flex", gap: 8 }}>
        <Input.Search
          placeholder="Search by name or email"
          onSearch={setQuery}
          enterButton
        />
      </div>

      <CandidateTable data={filtered} onSelect={(c) => setSelected(c)} />

      <Modal
        open={!!selected}
        onCancel={() => setSelected(null)}
        footer={null}
        title={selected?.name}
      >
        {selected && (
          <div>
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
            <div style={{ marginTop: 12 }}>
              <h4>Q & A</h4>
              {(selected.answers || []).map((a, i) => (
                <div
                  key={i}
                  style={{ padding: 8, borderBottom: "1px solid #eee" }}
                >
                  <div>
                    <b>Q{i + 1}:</b> {a.question}
                  </div>
                  <div>
                    <b>A:</b> {a.answer}
                  </div>
                  <div>
                    <b>Score:</b> {a.score}
                  </div>
                </div>
              ))}
            </div>
            {/* Delete button removed to keep all interview data safe and undeletable */}
          </div>
        )}
      </Modal>
    </div>
  );
}
