export const STATUSES = ["Interested","Applied","Under Review","Assessment","Interview","Selected","Rejected","No Response","Withdrawn"];
export const FIELDS = ["company","companyDescription","companyLogo","companyWebsite","companyLinkedin","title","category","location","type","workMode","salary","experience","education","date","source","status","applicants","postingDate","resumeId","jdFileId","url","portal","checker","ref","about","roleOverview","responsibilities","jd","requiredSkills","preferredQualifications","candidateGain","programmingLanguages","frameworks","databases","tools","softSkills","sourcePosting","rname","remail","rphone","notes","prep","interview","assess","follow"];
export const REF = ["name","email","phone","linkedin","role","asked","status","follow","notes"];
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, String(o?.[k] ?? "").slice(0, 50000)]));

// Only known string fields reach the database.
export function clean(body) {
  const a = pick(body, FIELDS);
  if (!a.company.trim() || !a.title.trim() || !STATUSES.includes(a.status)) return null;
  a.referrals = (Array.isArray(body.referrals) ? body.referrals : []).slice(0, 20).map((r) => pick(r, REF));
  return a;
}
