import React, { useEffect, useState } from "react";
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
    <div className="max-w-4xl mx-auto mt-6 bg-white rounded-lg shadow p-5">
      <h1 className="text-2xl font-bold text-center mb-4">
        AI Interview Assistant
      </h1>
      <div className="border-b border-gray-200 mb-4 flex gap-4">
        {tabItems.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveKey(tab.key)}
            className={
              "py-2 px-4 text-sm font-medium border-b-2 -mb-px transition-colors " +
              (activeKey === tab.key
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-blue-600 hover:border-blue-300")
            }
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div>{tabItems.find((t) => t.key === activeKey)?.children}</div>
      <WelcomeBackModal
        open={showWelcome}
        onClose={() => setShowWelcome(false)}
      />
    </div>
  );
}
