import React, { useEffect, useState } from "react";
import { Input, Button, Progress } from "antd";

/**
 * ChatBox props:
 * - question: { level, question }
 * - onSubmit(answer)
 * - currentIndex, totalQuestions
 * - initialTimeLeft (optional)
 */
export default function ChatBox({ question, onSubmit, currentIndex, totalQuestions }) {
  const levelTimes = { easy: 20, medium: 60, hard: 120 };
  const [answer, setAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(levelTimes[question.level] || 30);

  useEffect(() => {
    // reset when question changes
    setAnswer("");
    setTimeLeft(levelTimes[question.level] || 30);
  }, [question]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  const handleSubmit = (auto = false) => {
    const payload = answer.trim() || (auto ? "(auto-submitted: no answer)" : "");
    onSubmit(payload);
  };

  const percent = Math.round((timeLeft / (levelTimes[question.level] || 30)) * 100);

  return (
    <div className="chat-box">
      <div className="question">Question {currentIndex + 1}/{totalQuestions} — ({question.level.toUpperCase()})</div>
      <div style={{ marginBottom: 12 }}>{question.question}</div>

      <Input.TextArea rows={6} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write your answer here..." />

      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <Progress percent={percent} showInfo />
        </div>
        <div style={{ minWidth: 80, textAlign: "right" }}>{timeLeft}s</div>
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        <Button type="primary" onClick={() => handleSubmit(false)}>Submit</Button>
        <Button onClick={() => { setAnswer(""); }}>Clear</Button>
      </div>
    </div>
  );
}
