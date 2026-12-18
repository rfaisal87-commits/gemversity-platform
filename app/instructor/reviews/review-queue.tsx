"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type QueueItem = {
  id: string; user_id: string; attempt_number: number; submitted_at: string | null; max_score: number | null;
  assessment_title: string; course_title: string;
  responses: { question_id: string; answer: unknown; question: { prompt_markdown: string; points: number } | null }[];
};

export default function ReviewQueue({ initialQueue }: { initialQueue: QueueItem[] }) {
  const [queue, setQueue] = useState(initialQueue);
  const [scores, setScores] = useState<Record<string,string>>({});
  const [feedback, setFeedback] = useState<Record<string,string>>({});
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const supabase = createClient();

  async function grade(item: QueueItem) {
    const score = Number(scores[item.id]);
    if (!Number.isFinite(score) || score < 0 || score > Number(item.max_score)) {
      setMessage("Enter a valid score within the maximum marks."); return;
    }
    setBusyId(item.id); setMessage("");
    const { error } = await supabase.rpc("grade_manual_assessment_attempt", {
      p_attempt_id: item.id, p_score: score, p_feedback: feedback[item.id] || null,
    });
    if (error) setMessage(error.message);
    else {
      setQueue((current) => current.filter((entry) => entry.id !== item.id));
      setMessage("Assessment graded and result recorded.");
    }
    setBusyId("");
  }

  return <div className="review-queue">
    <div className="instructor-section-head"><div><p className="eyebrow">PENDING REVIEWS</p><h2>{queue.length} submissions awaiting review</h2></div></div>
    {!queue.length ? <div className="instructor-empty"><h3>No written assessments awaiting review.</h3><p>When learners submit written answers, their attempts will appear here for marking.</p></div> : queue.map((item) => <article className="instructor-assessment-card" key={item.id}>
      <div className="instructor-assessment-top"><div><span className="eyebrow">{item.course_title}</span><h3>{item.assessment_title}</h3><p>Attempt {item.attempt_number} · Learner {item.user_id.slice(0,8)} · Submitted {item.submitted_at ? new Date(item.submitted_at).toLocaleString() : "—"}</p></div><span className="status-draft">AWAITING REVIEW</span></div>
      <div className="review-responses">{item.responses.map((response) => <section className="review-response" key={response.question_id}><p className="eyebrow">QUESTION · {response.question?.points ?? "—"} POINTS</p><h4>{response.question?.prompt_markdown ?? "Question unavailable"}</h4><p className="learner-answer">{typeof response.answer === "string" ? response.answer : JSON.stringify(response.answer)}</p></section>)}</div>
      <div className="review-grade"><label>Score (maximum {item.max_score ?? "—"})<input type="number" min="0" max={item.max_score ?? undefined} step="0.01" value={scores[item.id] ?? ""} onChange={(event) => setScores((current) => ({ ...current, [item.id]: event.target.value }))} /></label><label>Feedback<textarea rows={3} value={feedback[item.id] ?? ""} onChange={(event) => setFeedback((current) => ({ ...current, [item.id]: event.target.value }))} placeholder="Provide specific, constructive feedback." /></label><button disabled={busyId === item.id} onClick={() => grade(item)}>{busyId === item.id ? "Recording…" : "Submit grade"}</button></div>
    </article>)}
    <p className="instructor-message" aria-live="polite">{message}</p>
  </div>;
}
