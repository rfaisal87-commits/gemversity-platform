import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import "./verify.css";

type Props = { searchParams: Promise<{ code?: string }> };
export const metadata = { title: "Verify a Credential | Gemversity", description: "Check the authenticity and current status of a Gemversity credential." };

export default async function VerifyPage({ searchParams }: Props) {
  const { code = "" } = await searchParams;
  let result: any = null;
  let checked = false;
  if (code.trim()) {
    checked = true;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("verify_credential", { p_credential_number: code.trim() });
    result = error ? null : data;
  }

  return <main className="verify-page">
    <header className="header"><Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link><Link className="header-cta" href="/academy">Explore Academy</Link></header>
    <section className="verify-panel">
      <p className="eyebrow">CREDENTIAL SERVICES</p>
      <h1>Verify a <em>credential</em></h1>
      <p className="verify-intro">Enter the credential number to check its authenticity and current status in the Gemversity register.</p>
      <form action="/verify" method="get" className="verify-form">
        <label htmlFor="code">Credential number</label>
        <input id="code" name="code" value={code} placeholder="Enter credential number" minLength={8} maxLength={100} required />
        <button type="submit">Verify credential</button>
      </form>
      {checked ? <section className="verify-result" aria-live="polite">
        {!result?.verified ? <><span className="verify-status invalid">NOT VERIFIED</span><h2>No matching credential</h2><p>We could not find a credential with that number. Check the number and try again.</p></> : <>
          <span className={result.status === "active" ? "verify-status active" : "verify-status revoked"}>{result.status === "active" ? "VERIFIED · ACTIVE" : "REVOKED"}</span>
          <h2>{result.course_title || "Gemversity credential"}</h2>
          <dl><div><dt>Credential number</dt><dd>{result.credential_number}</dd></div><div><dt>Credential type</dt><dd>{String(result.credential_kind).replaceAll("_"," ")}</dd></div><div><dt>Issued by</dt><dd>{result.issuer}</dd></div><div><dt>Issue date</dt><dd>{new Date(result.issued_at).toLocaleDateString("en-GB",{day:"2-digit",month:"long",year:"numeric"})}</dd></div>{result.revoked_at ? <div><dt>Revocation date</dt><dd>{new Date(result.revoked_at).toLocaleDateString("en-GB")}</dd></div> : null}</dl>
          <p className="verify-disclaimer">This register confirms the record and current status only. It does not imply external accreditation or equivalence to another institution's qualification.</p>
        </>}
      </section> : null}
    </section>
    <footer className="verify-footer">GEMVERSITY · LEARN THE INDUSTRY. EARN YOUR CREDENTIALS. TRADE WITH CONFIDENCE.</footer>
  </main>;
}
