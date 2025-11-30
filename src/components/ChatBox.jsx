import React, { useEffect, useState } from "react";

/**
 * ChatBox props:
 * - question: { level, question }
 * - onSubmit(answer)
 * - currentIndex, totalQuestions
 * - initialTimeLeft (optional)
 */
export default function ChatBox({
  question,
  onSubmit,
  currentIndex,
  totalQuestions,
}) {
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
    const payload =
      answer.trim() || (auto ? "(auto-submitted: no answer)" : "");
    onSubmit(payload);
  };

  const percent = Math.round(
    (timeLeft / (levelTimes[question.level] || 30)) * 100
  );

  return (
    <div className="chat-box">
      <div className="question">
        Question {currentIndex + 1}/{totalQuestions} — (
        {question.level.toUpperCase()})
      </div>
      <div className="mb-3 text-sm text-gray-800">{question.question}</div>

      <textarea
        rows={6}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Write your answer here..."
        className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-gray-200 overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="min-w-[80px] text-right text-sm font-medium">
          {timeLeft}s
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          className="px-4 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700"
          onClick={() => handleSubmit(false)}
        >
          Submit
        </button>
        <button
          className="px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-100"
          onClick={() => setAnswer("")}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
