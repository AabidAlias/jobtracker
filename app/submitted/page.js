"use client";
import { useEffect, useState } from "react";

const groups = [
  ["Company details", ["company", "companyDescription", "companyLogo", "companyWebsite", "companyLinkedin"]],
  ["Job details", ["title", "category", "type", "workMode", "location", "salary", "experience", "education"]],
  ["Application details", ["status", "date", "postingDate", "source", "applicants"]],
  ["Job description", ["about", "roleOverview", "responsibilities", "jd", "requiredSkills", "preferredQualifications", "candidateGain"]],
  ["Skills and requirements", ["programmingLanguages", "frameworks", "databases", "tools", "softSkills"]],
  ["Links and references", ["url", "portal", "checker", "ref"]],
  ["Recruiter and follow-up", ["rname", "remail", "rphone", "notes", "prep", "interview", "assess", "follow"]],
  ["Original job posting", ["sourcePosting"]]
];
const labels = {
  company: "Company", companyDescription: "Company description", companyLogo: "Company logo", companyWebsite: "Company website", companyLinkedin: "Company LinkedIn",
  title: "Job title", category: "Job category", type: "Job type", workMode: "Work mode", location: "Job location", salary: "Salary or stipend", experience: "Experience", education: "Education",
  status: "Application status", date: "Application date", postingDate: "Job posting date", source: "Source", applicants: "Number of applicants", about: "About the company", roleOverview: "Role overview", responsibilities: "Responsibilities", jd: "Job description", requiredSkills: "Required skills", preferredQualifications: "Preferred qualifications", candidateGain: "Candidate benefits", programmingLanguages: "Programming languages", frameworks: "Frameworks and libraries", databases: "Databases", tools: "Tools and technologies", softSkills: "Soft skills", url: "Job posting URL", portal: "Application portal URL", checker: "Status checker URL", ref: "Reference ID", rname: "Recruiter name", remail: "Recruiter email", rphone: "Recruiter phone", notes: "Notes", prep: "Interview preparation", interview: "Interview", assess: "Assessment deadline", follow: "Follow-up", sourcePosting: "Original pasted job posting"
};
const urlFields = new Set(["companyLogo", "companyWebsite", "companyLinkedin", "url", "portal", "checker"]);

export default function SubmittedPage() {
  const [apps, setApps] = useState([]), [files, setFiles] = useState([]), [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState(""), [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [appResponse, fileResponse] = await Promise.all([fetch("/api/apps"), fetch("/api/files")]);
        if (appResponse.status === 401 || fileResponse.status === 401) { setNeedsLogin(true); return; }
        if (!appResponse.ok || !fileResponse.ok) throw new Error("Could not load submitted applications.");
        const [appData, fileData] = await Promise.all([appResponse.json(), fileResponse.json()]);
        setApps(appData); setFiles(fileData);
      } catch (e) { setError(e.message || "Could not load submitted applications."); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  const submitted = apps.filter((app) => app.status && app.status !== "Interested");
  const fileById = new Map(files.map((file) => [String(file._id), file]));
  const selected = submitted.find((app) => String(app._id) === String(openId));

  return <main>
    <div className="row submitted-heading"><h1>Already submitted applications</h1><a className="button-link" href="/">Back to applications</a></div>
    {loading && <p>Loading applications…</p>}
    {needsLogin && <p role="alert">Please sign in to view your applications. <a href="/">Go to sign in</a></p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !needsLogin && !error && submitted.length === 0 && <p>No submitted applications yet.</p>}

    {!loading && !needsLogin && !error && submitted.length > 0 && <div className="scroll">
      <table><thead><tr><th>Company</th><th>Job title</th><th>Status</th><th>Application date</th><th>Resume submitted</th><th></th></tr></thead>
        <tbody>{submitted.map((app) => <tr key={app._id}>
          <td>{app.company}</td><td>{app.title}</td><td>{app.status}</td><td>{app.date || "Not provided"}</td>
          <td>{app.resumeId && fileById.has(String(app.resumeId)) ? <a href={`/api/files/${app.resumeId}`} target="_blank" rel="noreferrer">View resume</a> : "No resume attached"}</td>
          <td><button type="button" aria-expanded={String(openId) === String(app._id)} onClick={() => setOpenId(String(openId) === String(app._id) ? null : app._id)}>{String(openId) === String(app._id) ? "Close" : "Open"}</button></td>
        </tr>)}</tbody>
      </table>
    </div>}

    {selected && <div className="submitted-details">
      <h2>{selected.company} — {selected.title}</h2>
      {groups.map(([heading, keys]) => {
        const values = keys.filter((key) => String(selected[key] || "").trim());
        if (!values.length) return null;
        return <section className="detail-section" key={heading}><h3>{heading}</h3>
          <table className="detail-table"><tbody>{values.map((key) => <tr key={key}>
            <th>{labels[key] || key}</th><td className={key === "sourcePosting" ? "preformatted" : ""}>
              {urlFields.has(key) ? <a href={selected[key]} target="_blank" rel="noreferrer">{selected[key]}</a> : selected[key]}
            </td>
          </tr>)}</tbody></table>
        </section>;
      })}
      {["resumeId", "jdFileId"].some((key) => selected[key] && fileById.has(String(selected[key]))) && <section className="detail-section"><h3>Attached files</h3>
        <table className="detail-table"><tbody>{["resumeId", "jdFileId"].filter((key) => selected[key] && fileById.has(String(selected[key]))).map((key) => {
          const file = fileById.get(String(selected[key]));
          return <tr key={key}><th>{key === "resumeId" ? "Resume submitted" : "Job description file"}</th><td><a href={`/api/files/${file._id}`} target="_blank" rel="noreferrer">{file.metadata.label}</a> · <a href={`/api/files/${file._id}?download`}>Download</a></td></tr>;
        })}</tbody></table>
      </section>}
      {!!selected.referrals?.length && <section className="detail-section"><h3>Referrals</h3><div className="scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>LinkedIn</th><th>Role</th><th>Requested</th><th>Status</th><th>Follow-up</th><th>Notes</th></tr></thead><tbody>
        {selected.referrals.map((referral, index) => <tr key={index}><td>{referral.name}</td><td>{referral.email}</td><td>{referral.phone}</td><td>{referral.linkedin}</td><td>{referral.role}</td><td>{referral.asked}</td><td>{referral.status}</td><td>{referral.follow}</td><td>{referral.notes}</td></tr>)}
      </tbody></table></div></section>}
      {!!selected.history?.length && <section className="detail-section"><h3>Status history</h3><table><thead><tr><th>Status</th><th>Updated</th></tr></thead><tbody>
        {selected.history.map((item, index) => <tr key={index}><td>{item.status}</td><td>{new Date(item.at).toLocaleString()}</td></tr>)}
      </tbody></table></section>}
    </div>}
  </main>;
}
