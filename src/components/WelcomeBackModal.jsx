import React from "react";
import { Modal, Button } from "antd";
import { useSelector, useDispatch } from "react-redux";
import { setCurrentCandidate, clearCurrentCandidate } from "../redux/candidateSlice";

export default function WelcomeBackModal({ open, onClose }) {
  const dispatch = useDispatch();
  const currentId = useSelector((s) => s.candidatesState.currentCandidateId);
  const candidate = useSelector((s) => s.candidatesState.candidates.find(c => c.id === currentId));

  if (!candidate) return null;

  return (
    <Modal
      title="Welcome Back"
      open={open}
      onCancel={() => {
        onClose();
      }}
      footer={[
        <Button key="resume" type="primary" onClick={() => { onClose(); }}>
          Continue Session
        </Button>,
        <Button key="dismiss" onClick={() => { dispatch(clearCurrentCandidate()); onClose(); }}>
          Dismiss
        </Button>
      ]}
    >
      <p>We found an unfinished interview for <b>{candidate.name || "Unknown"}</b>.</p>
      <p>Score so far: {candidate.score ?? 0}</p>
    </Modal>
  )
}
