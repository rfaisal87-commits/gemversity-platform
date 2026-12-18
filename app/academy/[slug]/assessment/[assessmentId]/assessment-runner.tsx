"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Question = {
  id: string;
  prompt_markdown: string;
  question_type: "single_choice" | "multiple_choice" | "true_false" | "short_answer";
  options: unknown;
  points: number;
  sort_order: number;
};

type Attempt = {
  id: string;
  status: string;
  started_at: string;
  percentage: number | null;
  passed: boolean | null;
  requires_manual_review: boolean;
  instructor_feedback?: string | null;
};

type Props = {
  assessmentId: string;
  questions: Question[];
  timeLimitMinutes: number | null;
  attempt: Attempt | null;
  initialAnswers: Record<string, unknown>;
  remainingAttempts: number | null;
};

function optionsFor(question: Question): { value: string; label: string }[] {
  if (question.question_type === "true_false") {
    return [{ value: "true", label: "True" }, { value: "false", label: "False" }];
  }
  if (!Array.isArray(question.options)) return [];
  return question.options.map((option: any, index: number) => ({
    value: String(option.value ?? option.id ?? index),
    label: String(option.label ?? option.text ?? option.value ?? `Option ${index + 1}`),
  }));
}

export default function AssessmentRunner({
  assessmentId, questions, timeLimitMinutes, attempt: initialAttempt, initialAnswers, remainingAttempts: initialRemainingAttempts,
}: Props) {
  const [attempt, setAttempt] = useState<Attempt | null>(initialAttempt);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(initialRemainingAttempts);
  const [answers, setAnswers] = useState<Record<string, unknown>>(initialAnswers);
  const [busy, setBusy] = useState(false);
  const [pendingSaves, setPendingSaves] = useState(0);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<any>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (!attempt || attempt.status !== "in_progress" || !timeLimitMinutes || !attempt.started_at) {
      setRemainingSeconds(null);
      return;
    }
    const updateRemaining = () => {
      const deadline = new Date(attempt.started_at).getTime() + timeLimitMinutes * 60_000;
      setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    };
    updateRemaining();
    const interval = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(interval);
  }, [attempt?.id, attempt?.status, attempt?.started_at, timeLimitMinutes]);

  async function start() {
    setBusy(true);
    setNotice("");
    const { data, error } = await supabase.rpc("start_assessment_attempt", {
      p_assessment_id: assessmentId,
    });
    if (error || !data) {
      setNotice(error?.message || "Could not start the assessment.");
    } else {
      const { data: startedAttempt } = await supabase
        .from("assessment_attempts").select("started_at").eq("id", data).single();
      setAttempt({
        id: data,
        status: "in_progress",
        started_at: startedAttempt?.started_at ?? new Date().toISOString(),
        percentage: null,
        passed: null,
        requires_manual_review: false,
      });
      setAnswers({});
      setRemainingAttempts((remaining) => remaining === null ? null : Math.max(0, remaining - 1));
      setNotice("Your attempt has started. Answers save as you go.");
    }
    setBusy(false);
  }

  async function saveAnswer(questionId: string, answer: unknown) {
    if (!attempt || attempt.status !== "in_progress" ||
        (remainingSeconds !== null && remainingSeconds <= 0)) return;
    setAnswers((current) => ({ ...current, [questionId]: answer }));
    setPendingSaves((count) => count + 1);
    setNotice("Saving answer…");
    const { error } = await supabase.from("assessment_responses").upsert({
      attempt_id: attempt.id,
      question_id: questionId,
      answer,
      saved_at: new Date().toISOString(),
    }, { onConflict: "attempt_id,question_id" });
    setPendingSaves((count) => Math.max(0, count - 1));
    setNotice(error ? "Answer could not be saved. Please retry." : "All changes saved.");
  }

  async function submit() {
    if (!attempt || attempt.status !== "in_progress" || pendingSaves > 0) return;
    const timedOut = remainingSeconds !== null && remainingSeconds <= 0;
    if (!timedOut && !window.confirm("Submit this assessment? You will not be able to change answers afterwards.")) return;
    setBusy(true);
    setNotice("");
    const { data, error } = await supabase.rpc("submit_assessment_attempt", {
      p_attempt_id: attempt.id,
    });
    if (error) {
      setNotice(error.message || "Submission failed. Please retry.");
    } else {
      setResult(data);
      setAttempt({
        ...attempt,
        status: "submitted",
        percentage: data.percentage,
        passed: data.passed,
        requires_manual_review: data.requires_manual_review,
      });
      setNotice("Your assessment has been submitted.");
    }
    setBusy(false);
  }

  if (!attempt) {
    return <section className="assessment-start">
      <p className="eyebrow">READY WHEN YOU ARE</p>
      <h2>Begin your assessment</h2>
      <p>Your attempt is recorded when you start. Your answers are saved as you work.</p>
      <button disabled={busy} onClick={start}>{busy ? "Starting…" : "Start assessment"}</button>
      <p aria-live="polite">{notice}</p>
    </section>;
  }

  if (attempt.status !== "in_progress") {
    return <section className="assessment-result">
      <p className="eyebrow">ASSESSMENT SUBMITTED</p>
      <h2>{attempt.requires_manual_review ? "Awaiting academic review" : attempt.passed ? "Assessment passed" : "Assessment completed"}</h2>
      {attempt.requires_manual_review
        ? <p>Your responses include written answers. An instructor must review them before a final result can be issued.</p>
        : <p>Your result: <strong>{attempt.percentage ?? result?.percentage ?? "—"}%</strong></p>}
      {attempt.passed !== null ? <p>{attempt.passed ? "You have met the pass requirement." : "You have not yet met the pass requirement."}</p> : null}
      {attempt.instructor_feedback ? <div className="assessment-feedback"><p className="eyebrow">INSTRUCTOR FEEDBACK</p><p>{attempt.instructor_feedback}</p></div> : null}
      {(remainingAttempts === null || remainingAttempts > 0) ? <button disabled={busy} onClick={() => {
        setAttempt(null);
        setAnswers({});
        setResult(null);
        setNotice("");
      }}>Start another attempt</button> : <p>You have used all available attempts.</p>}
    </section>;
  }

  const timedOut = remainingSeconds !== null && remainingSeconds <= 0;
  return <section className="assessment-runner">
    <div className="assessment-runner-head">
      <div><p className="eyebrow">YOUR ATTEMPT</p><h2>{questions.length} questions</h2></div>
      <span>{Object.keys(answers).length} answered</span>
      {remainingSeconds !== null ? <strong className={remainingSeconds <= 60 ? "assessment-time urgent" : "assessment-time"}>
        {Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, "0")} remaining
      </strong> : null}
    </div>
    {timedOut ? <p role="status">Time is up. Your saved answers are locked. Submit to receive your result.</p> : null}
    {questions.map((question, index) => {
      const options = optionsFor(question);
      const current = answers[question.id];
      return <article className="assessment-question" key={question.id}>
        <div className="assessment-question-meta">
          <span>QUESTION {index + 1}</span>
          <span>{question.points} POINT{Number(question.points) === 1 ? "" : "S"}</span>
        </div>
        <h3>{question.prompt_markdown}</h3>
        {question.question_type === "short_answer"
          ? <textarea disabled={timedOut} rows={4} value={String(current ?? "")}
              onChange={(event) => setAnswers((state) => ({ ...state, [question.id]: event.target.value }))}
              onBlur={(event) => saveAnswer(question.id, event.target.value)} placeholder="Write your answer…" />
          : question.question_type === "multiple_choice"
            ? <div className="assessment-options">{options.map((option) => {
                const selected = Array.isArray(current) && current.includes(option.value);
                return <label key={option.value}>
                  <input disabled={timedOut} type="checkbox" checked={!!selected} onChange={(event) => {
                    const next = new Set(Array.isArray(current) ? current as string[] : []);
                    if (event.target.checked) next.add(option.value);
                    else next.delete(option.value);
                    saveAnswer(question.id, Array.from(next).sort());
                  }} />
                  <span>{option.label}</span>
                </label>;
              })}</div>
            : <div className="assessment-options">{options.map((option) => <label key={option.value}>
                <input disabled={timedOut} type="radio" name={question.id}
                  checked={String(current ?? "") === option.value}
                  onChange={() => saveAnswer(question.id, option.value)} />
                <span>{option.label}</span>
              </label>)}</div>}
      </article>;
    })}
    <div className="assessment-submit">
      <p aria-live="polite">{notice}</p>
      <button disabled={busy || pendingSaves > 0 || questions.length === 0}
        onClick={submit}>{busy ? "Submitting…" : pendingSaves > 0 ? "Saving answers…" : "Submit assessment"}</button>
    </div>
  </section>;
}
