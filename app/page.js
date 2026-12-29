"use client";
import { useEffect, useRef, useState } from "react";
import { STATUSES, REF } from "@/lib/clean";

const LABEL = { company:"Company *", companyDescription:"Company description", companyLogo:"Company logo URL", companyWebsite:"Company website", companyLinkedin:"Company LinkedIn URL", title:"Job title *", category:"Job category", date:"Application date", postingDate:"Job posting date", type:"Job type", workMode:"Work mode", location:"Job location", salary:"Salary or stipend", experience:"Experience requirements", education:"Education requirements", status:"Application status *", applicants:"Number of applicants", source:"Application source", resumeId:"Resume submitted", jdFileId:"JD file", url:"Job posting URL", portal:"Application portal URL", checker:"Status checker URL", ref:"Reference ID", about:"About the company", roleOverview:"Role overview", responsibilities:"Responsibilities", jd:"Other job description", requiredSkills:"Required skills", preferredQualifications:"Preferred qualifications", candidateGain:"What the candidate will gain", programmingLanguages:"Programming languages", frameworks:"Frameworks and libraries", databases:"Databases", tools:"Tools and technologies", softSkills:"Required soft skills", sourcePosting:"Original pasted job posting", rname:"Recruiter name", remail:"Recruiter email", rphone:"Recruiter phone", notes:"Notes", prep:"Interview preparation", interview:"Interview", assess:"Assessment deadline", follow:"Follow-up", asked:"Requested on" };
const label = (k) => LABEL[k] || k[0].toUpperCase() + k.slice(1);
const inputType = (k) => ["date","asked","postingDate"].includes(k) ? "date" : ["interview","assess"].includes(k) ? "datetime-local" : "text";
const EVENTS = ["interview","assess","follow"];
const GROUPS = [
  ["Company Details", ["company","companyDescription","companyLogo","companyWebsite","companyLinkedin"]],
  ["Job Details", ["title","category","type","workMode","location","salary","experience","education"]],
  ["Application Details", ["status","date","postingDate","source","applicants"]],
  ["Job Description", ["about","roleOverview","responsibilities","jd","candidateGain"]],
  ["Skills & Requirements", ["requiredSkills","preferredQualifications","programmingLanguages","frameworks","databases","tools","softSkills"]],
  ["Links & References", ["url","portal","checker","ref"]],
  ["Resume, contacts & follow-up", ["resumeId","jdFileId","rname","remail","rphone","notes","prep","interview","assess","follow"]],
  ["Original job posting", ["sourcePosting"]]
];
const AI_FIELDS = new Set(GROUPS.slice(0, 6).flatMap(([, fields]) => fields).filter((k) => !["resumeId","jdFileId"].includes(k)));

async function api(path, method = "GET", body) {
  const form = body instanceof FormData;
  const r = await fetch("/api/" + path, { method, body: form ? body : body && JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong. Try again."), { status: r.status });
  return data;
}
function calendar(a, k) {
  const start = new Date(a[k]), f = (d) => d.toISOString().replace(/[-:]|\.\d+/g, "");
  return "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: `${label(k)}: ${a.company}, ${a.title}`, dates: `${f(start)}/${f(new Date(+start + 36e5))}` });
}

export default function Home() {
  const [apps, setApps] = useState(null), [files, setFiles] = useState([]), [auth, setAuth] = useState(false);
  const [edit, setEdit] = useState(null), [board, setBoard] = useState(false), [q, setQ] = useState(""), [status, setStatus] = useState(""), [error, setError] = useState("");
  const [parserOpen, setParserOpen] = useState(false), [postingText, setPostingText] = useState(""), [extracting, setExtracting] = useState(false), [aiReview, setAiReview] = useState(false);
  const [authBusy, setAuthBusy] = useState(false), [authMode, setAuthMode] = useState("login");
  const authLock = useRef(false);
  const [fileLabel, setFileLabel] = useState(""), [fileCategory, setFileCategory] = useState(""), [fileKind, setFileKind] = useState("resume");
  const fileInput = useRef(null);

  async function load() {
    const [a, f] = await Promise.all([api("apps"), api("files")]);
    setApps(a); setFiles(f); setAuth(false);
  }
  async function run(fn) {
    setError("");
    try { await fn(); } catch (e) { if (e.status === 401) setAuth(true); setError(e.message); }
  }
  useEffect(() => { run(load); }, []);

  if (auth) return <main className="landing-page">
    <section className="landing-hero">
      <div className="landing-copy">
        <span className="eyebrow">A clearer way to move your career forward</span>
        <h1>Every application is a step toward <em>what’s next.</em></h1>
        <p className="landing-lede">Keep your job search focused. Job Memory brings your applications, job details, resumes, referrals, and interview plans together in one private workspace.</p>
        <p className="landing-motivation">Keep showing up. Keep learning. The right opportunity starts with the next step.</p>
      </div>
      <section className="landing-auth">
        <span className="eyebrow">Your next chapter starts here</span>
        <h2>Welcome to Job Memory</h2>
        <p>Sign in to continue, or create an account to start organizing your search.</p>
        <form onSubmit={async (e) => {
          e.preventDefault();
          if (authLock.current) return;
          authLock.current = true;
          const mode = e.nativeEvent.submitter?.value || "login";
          setAuthMode(mode); setAuthBusy(true);
          const body = { ...Object.fromEntries(new FormData(e.currentTarget)), mode };
          try { await run(async () => { await api("auth", "POST", body); await load(); }); }
          finally { authLock.current = false; setAuthBusy(false); }
        }}>
          <input name="email" type="email" placeholder="Email" autoComplete="email" required />
          <input name="password" type="password" placeholder="Password (8+ characters)" autoComplete="current-password" minLength={8} required />
          <div className="row"><button type="submit" value="login" disabled={authBusy}>{authBusy && authMode === "login" ? "Signing in…" : "Sign in"}</button><button type="submit" value="register" disabled={authBusy}>{authBusy && authMode === "register" ? "Creating account…" : "Create account"}</button></div>
        </form>
        <p className="landing-error" role="alert">{error}</p>
      </section>
    </section>
    <section className="landing-info">
      <span className="eyebrow">A little more clarity, one application at a time</span>
      <h2>Keep the details in one place.</h2>
      <div className="feature-grid">
        <article><h3>See your progress</h3><p>Track each role from interested to applied, interview, and final decision.</p></article>
        <article><h3>Keep the right files close</h3><p>Attach the resume and job description that belong to each application.</p></article>
        <article><h3>Turn a posting into a draft</h3><p>Paste a job posting and review the extracted details before saving.</p></article>
        <article><h3>Prepare for what’s next</h3><p>Keep referrals, interview notes, deadlines, and follow-ups with the role.</p></article>
      </div>
    </section>
  </main>;
  if (!apps) return <main>{error || "Loading…"}</main>;

  const shown = apps.filter((a) => (!status || a.status === status) && JSON.stringify(a).toLowerCase().includes(q.toLowerCase()));
  const count = (...s) => apps.filter((a) => s.includes(a.status)).length;
  const set = (k, v) => setEdit((x) => ({ ...x, [k]: v }));
  const setRef = (i, k, v) => set("referrals", edit.referrals.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  const save = (e) => { e.preventDefault(); run(async () => {
    if (!edit._id) {
      const norm = (v) => String(v || "").trim().toLowerCase();
      const duplicate = apps.find((a) => (norm(a.company) === norm(edit.company) && norm(a.title) === norm(edit.title)) || (edit.url && norm(a.url) === norm(edit.url)));
      if (duplicate && !confirm(`A similar application for ${duplicate.company} — ${duplicate.title} already exists. Save another one?`)) return;
    }
    await api(edit._id ? "apps/" + edit._id : "apps", edit._id ? "PUT" : "POST", edit);
    setEdit(null); setAiReview(false); await load();
  }); };
  const extract = async () => {
    setExtracting(true);
    await run(async () => {
      const { extracted } = await api("extract", "POST", { posting: postingText });
      setEdit({ ...extracted, status: extracted.status || "", type: extracted.type || "", sourcePosting: postingText, referrals: [] });
      setAiReview(true); setParserOpen(false);
    });
    setExtracting(false);
  };
  const upload = () => {
    const file = fileInput.current?.files?.[0];
    if (!file) { setError("Choose a PDF or DOCX file to upload."); return; }
    const attachmentField = fileKind === "jd" ? "jdFileId" : "resumeId";
    const body = new FormData();
    body.append("label", fileLabel); body.append("category", fileCategory); body.append("kind", fileKind); body.append("file", file);
    run(async () => {
      const { id } = await api("files", "POST", body);
      setEdit((current) => current ? { ...current, [attachmentField]: id } : current);
      setFileLabel(""); setFileCategory(""); if (fileInput.current) fileInput.current.value = "";
      await load();
    });
  };

  function field(k) {
    const value = edit[k] || "", change = (e) => set(k, e.target.value);
    const options = k === "status" ? [["", "Choose status"], ...STATUSES.map((s) => [s, s])] : k === "type" ? [["", "Not provided"], ...["Full-time","Internship","Part-time","Contract"].map((s) => [s, s])]
      : k === "workMode" ? [["", "Not provided"], ...["Remote","Hybrid","On-site"].map((s) => [s, s])]
      : ["resumeId","jdFileId"].includes(k) ? [["", "None"], ...files.filter((f) => f.metadata.kind === (k === "resumeId" ? "resume" : "jd")).map((f) => [f._id, f.metadata.label])] : null;
    const missing = aiReview && AI_FIELDS.has(k) && !String(value).trim();
    return <label key={k} className={missing ? "missing" : ""}>{label(k)}{missing && <small>Not provided in the posting</small>}
      {options ? <select value={value} onChange={change} required={k === "status"}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : ["companyDescription","about","roleOverview","responsibilities","jd","requiredSkills","preferredQualifications","candidateGain","programmingLanguages","frameworks","databases","tools","softSkills","experience","education","sourcePosting","notes","prep"].includes(k) ? <textarea rows={k === "sourcePosting" ? 8 : 4} value={value} onChange={change} />
        : <input type={k === "follow" ? "datetime-local" : inputType(k)} value={value} onChange={change} required={k === "company" || k === "title"} />}
    </label>;
  }
  const card = (a) => <div className="card" key={a._id}><button className="text-button" onClick={() => setEdit(a)}>{a.company}</button> {a.title}</div>;
  const attachedFiles = edit ? [
    ["resumeId", edit.resumeId], ["jdFileId", edit.jdFileId]
  ].map(([fieldName, id]) => ({ fieldName, file: files.find((f) => String(f._id) === String(id)) })).filter(({ file }) => file) : [];

  return <main>
    <h1>Job Memory</h1>
    <div className="row">
      <span>Total {apps.length}</span><span>Submitted {apps.length - count("Interested")}</span><span>Interviewing {count("Interview")}</span><span>Selected {count("Selected")}</span><span>Rejected {count("Rejected")}</span>
    </div>
    <div className="row">
      <button onClick={() => { setAiReview(false); setParserOpen(false); setEdit({ status: "Applied", type: "Full-time", referrals: [] }); }}>Add application</button>
      <button onClick={() => { setEdit(null); setAiReview(false); setParserOpen(!parserOpen); setError(""); }}>Paste job posting (AI)</button>
      <button onClick={() => setBoard(!board)}>{board ? "Table view" : "Board view"}</button>
      <input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      <button onClick={() => run(async () => { await api("auth", "DELETE"); setApps(null); setEdit(null); setAuth(true); })}>Sign out</button>
    </div>
    <p role="alert">{error}</p>

    {parserOpen && <section className="parser-panel">
      <h2>AI Job Application Parser</h2>
      <label>Paste Job Posting Here<textarea rows={12} value={postingText} onChange={(e) => setPostingText(e.target.value)} placeholder="Paste the complete job posting, including any application details or links." /></label>
      <div className="row"><button type="button" disabled={extracting || postingText.trim().length < 30} onClick={extract}>{extracting ? "Extracting information…" : "Extract Information with AI"}</button><button type="button" onClick={() => { setParserOpen(false); setPostingText(""); }}>Cancel</button></div>
      <small>Nothing is saved until you review the fields and choose Save application.</small>
    </section>}

    {edit ? <form onSubmit={save} key={edit._id || "new"}>
      <div className="row">
        {["url","portal","checker"].filter((k) => /^https?:\/\//i.test(edit[k])).map((k) => <a key={k} href={edit[k]} target="_blank" rel="noreferrer">Open {label(k)}</a>)}
        {["resumeId","jdFileId"].filter((k) => edit[k]).map((k) => <a key={k} href={"/api/files/" + edit[k]} target="_blank">Open {label(k)}</a>)}
        {EVENTS.filter((k) => edit[k]).map((k) => <a key={k} href={calendar(edit, k)} target="_blank" rel="noreferrer">Add {label(k).toLowerCase()} to Google Calendar</a>)}
      </div>
      {GROUPS.map(([heading, fields]) => <section className="form-section" key={heading}><h3>{heading}</h3><div className="form">{fields.map(field)}</div></section>)}
      <section className="file-panel">
        <h3>Files attached to this application</h3>
        <div className="row">
          <input placeholder="Name" value={fileLabel} onChange={(e) => setFileLabel(e.target.value)} />
          <input placeholder="Category" value={fileCategory} onChange={(e) => setFileCategory(e.target.value)} />
          <select value={fileKind} onChange={(e) => setFileKind(e.target.value)}><option value="resume">Resume</option><option value="jd">Job description</option></select>
          <input ref={fileInput} type="file" accept=".pdf,.docx" />
          <button type="button" onClick={upload}>Upload file</button>
        </div>
        {attachedFiles.length === 0 && <p>No resume or JD file is attached to this application yet.</p>}
        {attachedFiles.map(({ fieldName, file }) => <div className="row" key={file._id}>{label(fieldName)}: {file.metadata.label} ({file.metadata.category || file.metadata.kind})
          <a href={"/api/files/" + file._id} target="_blank" rel="noreferrer">Open</a><a href={"/api/files/" + file._id + "?download"}>Download</a>
          <button type="button" onClick={() => set(fieldName, "")}>Remove from application</button>
        </div>)}
      </section>
      <h3>Referrals (optional)</h3>
      {(edit.referrals || []).map((r, i) => <div className="form card" key={i}>
        {REF.map((k) => <label key={k}>{label(k)}
          {k === "status" ? <select value={r[k] || "Pending"} onChange={(e) => setRef(i, k, e.target.value)}>{["Pending","Accepted","Rejected","No Response"].map((s) => <option key={s}>{s}</option>)}</select>
            : <input type={["asked","follow"].includes(k) ? "date" : "text"} value={r[k] || ""} onChange={(e) => setRef(i, k, e.target.value)} />}</label>)}
        <button type="button" onClick={() => set("referrals", edit.referrals.filter((_, j) => j !== i))}>Remove referral</button>
      </div>)}
      <div className="row">
        <button type="button" onClick={() => set("referrals", [...(edit.referrals || []), { status: "Pending" }])}>Add referral</button>
        <button>Save application</button><button type="button" onClick={() => { setEdit(null); setAiReview(false); }}>Cancel</button>
        {edit._id && <button type="button" onClick={() => confirm("Delete this application?") && run(async () => { await api("apps/" + edit._id, "DELETE"); setEdit(null); await load(); })}>Delete</button>}
      </div>
      {edit.history?.map((h, i) => <div key={i}>{new Date(h.at).toLocaleString()}: {h.status}</div>)}
    </form>
    : board ? <div className="board">{STATUSES.map((s) => <section key={s}><b>{s}</b>{shown.filter((a) => a.status === s).map(card)}</section>)}</div>
    : <div className="scroll"><table><thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Applied</th></tr></thead><tbody>
        {shown.map((a) => <tr key={a._id}><td><button className="text-button" onClick={() => setEdit(a)}>{a.company}</button></td><td>{a.title}</td><td>{a.status}</td><td>{a.date}</td></tr>)}
      </tbody></table></div>}
    <div className="row bottom-nav"><a className="button-link" href="/submitted">Already submitted applications</a></div>

  </main>;
}
