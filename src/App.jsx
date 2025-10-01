import React, { useEffect, useState } from "react";
import { Tabs } from "antd";
import Interviewee from "./pages/Interviewee";
import Interviewer from "./pages/Interviewer";
import WelcomeBackModal from "./components/WelcomeBackModal";
import { useSelector } from "react-redux";

export default function App() {
  const [activeKey, setActiveKey] = useState("interviewee");
  const candidates = useSelector((state) => state.candidatesState.candidates);
  const currentCandidateId = useSelector(
    (state) => state.candidatesState.currentCandidateId
  );

  // Find current candidate and check if finished
  const currentCandidate = candidates.find((c) => c.id === currentCandidateId);
  const interviewFinished = currentCandidate?.status === "finished";

  const [showWelcome, setShowWelcome] = useState(false);
  useEffect(() => {
    if (currentCandidateId) setShowWelcome(true);
  }, [currentCandidateId]);

  // Only show Interviewer tab if interview is finished
  const tabItems = [
    { label: "Interviewee", key: "interviewee", children: <Interviewee /> },
  ];
  if (interviewFinished) {
    tabItems.push({
      label: "Interviewer",
      key: "interviewer",
      children: <Interviewer />,
    });
  }

  return (
    <div
      style={{
        maxWidth: 1000,
        margin: "20px auto",
        background: "#fff",
        padding: 20,
        borderRadius: 8,
      }}
    >
      <h1 style={{ textAlign: "center" }}>AI Interview Assistant</h1>
      <Tabs activeKey={activeKey} onChange={setActiveKey} items={tabItems} />
      <WelcomeBackModal
        open={showWelcome}
        onClose={() => setShowWelcome(false)}
      />
    </div>
  );
}
