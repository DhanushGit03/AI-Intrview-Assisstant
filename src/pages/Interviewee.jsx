import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addCandidate,
  updateCandidate,
  setCurrentCandidate,
} from "../redux/candidateSlice";
import parseResume from "../utils/parseResume";
import { v4 as uuidv4 } from "uuid";
import ChatBox from "../components/ChatBox";
import { scoreAnswer, getRandomQuestions } from "../utils/aiMock";
import Interviewer from "./Interviewer"; // Add this import at the top

export default function Interviewee() {
  const dispatch = useDispatch();
  const candidates = useSelector((s) => s.candidatesState.candidates);
  const currentCandidateId = useSelector(
    (s) => s.candidatesState.currentCandidateId
  );
  const candidateFromStore = candidates.find(
    (c) => c.id === currentCandidateId
  );

  const [file, setFile] = useState(null);
  const [info, setInfo] = useState({ name: "", email: "", phone: "" });
  const [stage, setStage] = useState("upload"); // upload / fill / interview / finished
  const [candidateId, setCandidateId] = useState(null);
  const [qIndex, setQIndex] = useState(0);

  // Store questions for this interview session
  const [questions, setQuestions] = useState([]);

  // Check if this email has already finished an interview
  const alreadyInterviewed = candidates.some(
    (c) => c.email === info.email && c.status === "finished"
  );
  // Check if candidate has already finished the interview (by id)
  const alreadyFinished = candidateFromStore?.status === "finished";

  useEffect(() => {
    if (candidateFromStore) {
      setCandidateId(candidateFromStore.id);
      setInfo({
        name: candidateFromStore.name || "",
        email: candidateFromStore.email || "",
        phone: candidateFromStore.phone || "",
      });
      if ((candidateFromStore.answers || []).length > 0) {
        setQuestions(
          candidateFromStore.answers.map((a) => ({
            question: a.question,
            level: a.level,
          }))
        );
      } else {
        setQuestions(getRandomQuestions());
      }
      // Always set stage to "finished" if candidate has completed interview
      if (candidateFromStore.status === "finished") {
        setStage("finished");
      } else if ((candidateFromStore.answers || []).length < questions.length) {
        setStage("interview");
        setQIndex((candidateFromStore.answers || []).length);
      } else {
        setStage("upload");
      }
    } else {
      setQuestions(getRandomQuestions());
      setStage("upload");
    }
    // eslint-disable-next-line
  }, []);

  const handleParse = async () => {
    if (!file) {
      alert("Please select a PDF/DOCX resume.");
      return;
    }
    const parsed = await parseResume(file);
    setInfo(parsed);
    // If anything missing, let user fill
    if (!parsed.name || !parsed.email || !parsed.phone) {
      setStage("fill");
    } else {
      setStage("ready");
    }
  };

  const startInterview = () => {
    // Check if this email has already finished an interview
    if (
      candidates.some((c) => c.email === info.email && c.status === "finished")
    ) {
      alert(
        "You have already completed the interview. Please check the dashboard for your results."
      );
      return;
    }
    const id = uuidv4();
    const candidateObj = {
      id,
      name: info.name || "",
      email: info.email || "",
      phone: info.phone || "",
      answers: [],
      score: 0,
      summary: "",
      status: "incomplete",
    };
    dispatch(addCandidate(candidateObj));
    dispatch(setCurrentCandidate(id));
    setCandidateId(id);
    setQuestions(getRandomQuestions());
    setStage("interview");
    setQIndex(0);
  };

  const handleSubmitAnswer = (answer) => {
    const q = questions[qIndex];
    const sc = scoreAnswer(answer);
    const updatedAnswer = {
      question: q.question,
      level: q.level,
      answer,
      score: sc,
    };
    const candidate = candidateFromStore || { answers: [] };
    const newAnswers = [...(candidate.answers || []), updatedAnswer];

    dispatch(
      updateCandidate({ id: candidateId, data: { answers: newAnswers } })
    );

    if (qIndex + 1 < questions.length) {
      setQIndex(qIndex + 1);
    } else {
      const totalScore = newAnswers.reduce((s, a) => s + (a.score || 0), 0);
      const summary = `Final score: ${totalScore} / ${questions.length * 10}`;
      dispatch(
        updateCandidate({
          id: candidateId,
          data: { score: totalScore, summary, status: "finished" },
        })
      );
      setStage("finished");
      alert("Interview finished. You can check the dashboard.");
    }
  };

  // Prevent retaking the interview if already finished (by id)
  if (alreadyFinished) {
    return (
      <div className="max-w-2xl mx-auto my-10">
        <div className="mb-6 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <p className="font-semibold mb-1">Interview Already Completed</p>
          <p>
            Thank you for participating! You have already completed your
            interview. Below is the dashboard where you can view your results
            and summaries.
          </p>
        </div>
        <Interviewer />
      </div>
    );
  }

  // Prevent retaking the interview if already finished (by email) and info.email is set
  if (info.email && alreadyInterviewed) {
    return (
      <div className="max-w-2xl mx-auto my-10">
        <div className="mb-6 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <p className="font-semibold mb-1">Interview Already Completed</p>
          <p>
            Thank you for participating! You have already completed your
            interview. Below is the dashboard where you can view your results
            and summaries.
          </p>
        </div>
        <Interviewer />
      </div>
    );
  }

  return (
    <div>
      {stage === "upload" && (
        <div>
          <h2 className="text-xl font-semibold mb-3">
            Upload Resume (PDF or DOCX)
          </h2>
          <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md shadow hover:bg-blue-700 cursor-pointer">
            <input
              type="file"
              accept=".pdf,.docx,.doc"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFile(f);
              }}
            />
            Select file
          </label>
          {file && (
            <div className="mt-2 text-sm text-gray-700 flex items-center gap-2">
              <span>Selected file: {file.name}</span>
              <button
                className="px-2 py-1 text-xs rounded border border-gray-300 hover:bg-gray-100"
                onClick={() => setFile(null)}
              >
                Remove
              </button>
            </div>
          )}
          <div className="mt-3">
            <button
              className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-md shadow hover:bg-emerald-700"
              onClick={handleParse}
            >
              Parse Resume
            </button>
          </div>
        </div>
      )}

      {stage === "fill" && (
        <div className="mt-3">
          <h3 className="text-lg font-semibold mb-2">
            Resume parsed — please fill missing fields
          </h3>
          <div className="space-y-2">
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Name"
              value={info.name}
              onChange={(e) => setInfo({ ...info, name: e.target.value })}
            />
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Email"
              value={info.email}
              onChange={(e) => setInfo({ ...info, email: e.target.value })}
            />
            <input
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Phone"
              value={info.phone}
              onChange={(e) => setInfo({ ...info, phone: e.target.value })}
            />
          </div>
          <div className="mt-3">
            <button
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md shadow hover:bg-blue-700"
              onClick={() => setStage("ready")}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {stage === "ready" && (
        <div>
          <h3 className="text-lg font-semibold mb-2">Candidate Info</h3>
          <div className="space-y-1 text-sm text-gray-800 mb-3">
            <p>
              <b>Name:</b> {info.name}
            </p>
            <p>
              <b>Email:</b> {info.email}
            </p>
            <p>
              <b>Phone:</b> {info.phone}
            </p>
          </div>
          <button
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md shadow hover:bg-blue-700"
            onClick={startInterview}
          >
            Start Interview
          </button>
        </div>
      )}

      {stage === "interview" && (
        <div className="mt-3">
          <ChatBox
            question={questions[qIndex]}
            onSubmit={handleSubmitAnswer}
            currentIndex={qIndex}
            totalQuestions={questions.length}
          />
        </div>
      )}

      {stage === "finished" && (
        <div>
          <h3 className="text-lg font-semibold mb-1">Interview finished</h3>
          <p className="text-sm text-gray-700">
            Thank you — your interview has been saved. Open the Interviewer tab
            to view results.
          </p>
        </div>
      )}
    </div>
  );
}
