"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Course = { id: string; title: string; slug: string; subject_area: string; status: string };
type Assessment = { id: string; course_id: string; title: string; status: string; assessment_type: string; pass_percentage: number; created_at: string };

export default function InstructorWorkspace({ userId, courses, initialAssessments }: { userId: string; courses: Course[]; initialAssessments: Assessment[] }) {
  const [assessments, setAssessments] = useState(initialAssessments);
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pass, setPass] = useState("70");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const supabase = createClient();

  async function createAssessment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const { data, error } = await supabase.from("assessments").insert({
      course_id: courseId, instructor_id: userId, title: title.trim(), description: description.trim() || null,
      pass_percentage: Number(pass), status: "draft", assessment_type: "practice",
    }).select("id,course_id,title,status,assessment_type,pass_percentage,created_at").single();
    if (error) setMessage(error.message);
    else { setAssessments((current) => [data, ...current]); setTitle(""); setDescription(""); setMessage("Draft assessment created. You can now add questions."); }
    setBusy(false);
  }

  async function addQuestion(event: React.FormEvent<HTMLFormElement>, assessmentId: string) {
    event.preventDefault(); setBusy(true); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const prompt = String(form.get("prompt") || "").trim();
    const type = String(form.get("question_type") || "single_choice");
    const rawOptions = String(form.get("options") || "");
    const correct = String(form.get("correct_answer") || "").trim();
    const options = type === "true_false" ? [{ value: "true", label: "True" }, { value: "false", label: "False" }] :
      rawOptions.split("\n").map((label) => label.trim()).filter(Boolean).map((label, index) => ({ value: String(index + 1), label }));
    const { data: question, error } = await supabase.from("assessment_questions").insert({
      assessment_id: assessmentId, prompt_markdown: prompt, question_type: type, options, points: Number(form.get("points") || 1),
    }).select("id").single();
    if (error) { setMessage(error.message); setBusy(false); return; }
    if (type !== "short_answer") {
      const answer = type === "multiple_choice" ? correct.split(",").map((value) => value.trim()).filter(Boolean).sort() :
        type === "true_false" ? correct.toLowerCase() === "true" : correct;
      const { error: keyError } = await supabase.from("assessment_answer_keys").insert({ question_id: question.id, correct_answer: answer });
      if (keyError) { setMessage("Question saved, but answer key failed: " + keyError.message); setBusy(false); return; }
    }
    setMessage("Question and answer key saved to draft.");
    formElement.reset();
    setBusy(false);
  }

  async function publish(id: string) {
    setBusy(true); setMessage("");
    const { error } = await supabase.from("assessments").update({ status: "published", published_at: new Date().toISOString() }).eq("id", id);
    if (error) setMessage(error.message);
    else { setAssessments((current) => current.map((item) => item.id === id ? { ...item, status: "published" } : item)); setMessage("Assessment published to enrolled learners."); }
    setBusy(false);
  }

  return <div className="instructor-workspace">
    <div className="instructor-section-head"><div><p className="eyebrow">YOUR COURSES</p><h2>Course assessments</h2></div></div>
    {!courses.length ? <div className="instructor-empty"><h3>No instructor-assigned courses yet.</h3><p>Once a course is assigned to your instructor account, it will appear here for assessment authoring.</p></div> : <>
      <form className="assessment-create" onSubmit={createAssessment}>
        <p className="eyebrow">CREATE A NEW ASSESSMENT</p><h3>Assessment details</h3>
        <label>Course<select required value={courseId} onChange={(event) => setCourseId(event.target.value)}>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
        <label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Diamond Fundamentals — Module 1" /></label>
        <label>Description<textarea rows={2} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What will this assessment evaluate?" /></label>
        <label>Pass percentage<input type="number" min="1" max="100" value={pass} onChange={(event) => setPass(event.target.value)} /></label>
        <button disabled={busy || !courseId}>{busy ? "Saving…" : "Create draft assessment"}</button>
      </form>
      <div className="instructor-assessment-list">{assessments.map((assessment) => {
        const course = courses.find((item) => item.id === assessment.course_id);
        return <article className="instructor-assessment-card" key={assessment.id}>
          <div className="instructor-assessment-top"><div><span className="eyebrow">{course?.title ?? "COURSE"}</span><h3>{assessment.title}</h3></div><span className={assessment.status === "published" ? "status-published" : "status-draft"}>{assessment.status.toUpperCase()}</span></div>
          <p>{assessment.assessment_type} · Pass mark {assessment.pass_percentage}%</p>
          {assessment.status === "draft" ? <form onSubmit={(event) => addQuestion(event, assessment.id)} className="question-create">
            <h4>Add a question</h4>
            <label>Question prompt<textarea name="prompt" required rows={2} placeholder="Write a clear, unambiguous question." /></label>
            <label>Question type<select name="question_type"><option value="single_choice">Single choice</option><option value="multiple_choice">Multiple choice</option><option value="true_false">True / False</option><option value="short_answer">Short answer (manual review)</option></select></label>
            <label>Options — one per line<textarea name="options" rows={3} placeholder={"Option one\nOption two\nOption three"} /></label>
            <label>Correct answer<input name="correct_answer" placeholder="Option number (e.g. 2); multiple: 1,3; true/false" /></label>
            <label>Points<input name="points" type="number" min="0.5" max="1000" step="0.5" defaultValue="1" /></label>
            <button disabled={busy}>{busy ? "Saving…" : "Save question"}</button>
          </form> : null}
          {assessment.status === "draft" ? <button className="publish-assessment" disabled={busy} onClick={() => publish(assessment.id)}>Publish when ready</button> : null}
          {course ? <Link href={`/academy/${course.slug}`}>View course pathway</Link> : null}
        </article>;
      })}</div>
    </>}
    <p className="instructor-message" aria-live="polite">{message}</p>
  </div>;
}
