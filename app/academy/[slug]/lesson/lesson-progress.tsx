"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  lessonId: string;
  userId: string;
  initialStatus: string;
  initialPercent: number;
};

export default function LessonProgress({ lessonId, userId, initialStatus, initialPercent }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [percent, setPercent] = useState(initialPercent);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function saveProgress(nextStatus: string, nextPercent: number) {
    setSaving(true);
    setMessage("");
    const now = new Date().toISOString();
    const supabase = createClient();
    const { error } = await supabase.from("lesson_progress").upsert({
      lesson_id: lessonId,
      user_id: userId,
      status: nextStatus,
      progress_percent: nextPercent,
      last_position_seconds: 0,
      started_at: nextStatus === "not_started" ? null : now,
      completed_at: nextStatus === "completed" ? now : null,
      updated_at: now,
    }, { onConflict: "lesson_id,user_id" });

    if (error) {
      setMessage("Your progress could not be saved. Please try again.");
    } else {
      setStatus(nextStatus);
      setPercent(nextPercent);
      setMessage(nextStatus === "completed" ? "Lesson marked as complete." : "Progress saved.");
    }
    setSaving(false);
  }

  return (
    <section className="lesson-progress">
      <div className="lesson-progress-heading"><div><p className="eyebrow">YOUR PROGRESS</p><strong>{status === "completed" ? "Completed" : percent > 0 ? "In progress" : "Not started"}</strong></div><span>{percent}%</span></div>
      <div className="lesson-progress-track" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
      <div className="lesson-progress-actions">
        {status === "completed"
          ? <button type="button" disabled={saving} onClick={() => saveProgress("in_progress", 50)}>Reopen lesson</button>
          : <button type="button" disabled={saving} onClick={() => saveProgress("completed", 100)}>{saving ? "Saving…" : "Mark lesson complete"}</button>}
        {percent === 0 && status !== "completed" ? <button className="lesson-secondary" type="button" disabled={saving} onClick={() => saveProgress("in_progress", 10)}>Start lesson</button> : null}
      </div>
      <p className="lesson-save-message" aria-live="polite">{message}</p>
    </section>
  );
}
